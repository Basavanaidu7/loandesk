import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { customerCollection } from "@/lib/mongodb";

const editableFields = ["name", "phone", "email", "loanType", "principal", "outstanding", "monthlyPayment", "status", "nextDue"] as const;
const validStatuses = new Set(["On track", "Due soon", "Overdue"]);

export async function GET(request: NextRequest, context: { params: Promise<{ customerId: string }> }) {
  try {
    const user = requireUser(request);
    const { customerId } = await context.params;
    const customer = await (await customerCollection()).findOne(
      { customerId, $or: [{ ownerId: user.userId }, { isSample: true }] },
      { projection: { _id: 0 } },
    );
    if (!customer) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    return NextResponse.json(customer);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load customer.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ customerId: string }> }) {
  try {
    const user = requireUser(request);
    const { customerId } = await context.params;
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Customer updates must be a JSON object." }, { status: 400 });
    const updates: Record<string, unknown> = {};
    for (const field of editableFields) {
      if (!(field in body)) continue;
      const value = body[field];
      if (field === "principal" || field === "outstanding" || field === "monthlyPayment") {
        const number = Number(value);
        if (!Number.isFinite(number) || number < 0) return NextResponse.json({ error: `${field} must be a non-negative number.` }, { status: 400 });
        updates[field] = number;
      } else if (field === "status") {
        if (!validStatuses.has(value)) return NextResponse.json({ error: "Invalid customer status." }, { status: 400 });
        updates[field] = value;
      } else if (typeof value === "string" && value.trim()) {
        updates[field] = field === "email" ? value.trim().toLowerCase() : value.trim();
      } else {
        return NextResponse.json({ error: `${field} must be a non-empty string.` }, { status: 400 });
      }
    }
    if (!Object.keys(updates).length) return NextResponse.json({ error: "Provide at least one editable field." }, { status: 400 });
    if (typeof updates.name === "string") updates.initials = updates.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    updates.updatedAt = new Date();
    const result = await (await customerCollection()).findOneAndUpdate(
      { customerId, ownerId: user.userId },
      { $set: updates },
      { returnDocument: "after", projection: { _id: 0 } },
    );
    if (!result) return NextResponse.json({ error: "Customer not found or you do not have access." }, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update customer.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ customerId: string }> }) {
  try {
    const user = requireUser(request);
    const { customerId } = await context.params;
    const result = await (await customerCollection()).deleteOne({ customerId, ownerId: user.userId });
    if (!result.deletedCount) return NextResponse.json({ error: "Customer not found or you do not have access." }, { status: 404 });
    return NextResponse.json({ deleted: true, customerId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete customer.";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
