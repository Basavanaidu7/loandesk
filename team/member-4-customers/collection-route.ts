import { NextRequest, NextResponse } from "next/server";
import { customerCollection } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const user = requireUser(request);
    const collection = await customerCollection();
    const customers = await collection.find({ $or: [{ ownerId: user.userId }, { isSample: true }] }, { projection: { _id: 0 } }).sort({ name: 1 }).toArray();
    return NextResponse.json(customers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load customers.";
    if (message === "Unauthorized") return NextResponse.json({ error: message }, { status: 401 });
    console.error("Unable to load customers:", error);
    return NextResponse.json({ error: "Could not connect to the customer database. Please retry." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = requireUser(request);
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Customer details must be a JSON object." }, { status: 400 });
    if (typeof body.name !== "string" || !body.name.trim() || typeof body.phone !== "string" || typeof body.email !== "string" || typeof body.loanType !== "string") {
      return NextResponse.json({ error: "Name, phone, email, and loan type are required." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(body.email.trim())) return NextResponse.json({ error: "Enter a valid customer email address." }, { status: 400 });
    const principal = Number(body.principal);
    const outstanding = Number(body.outstanding);
    const monthlyPayment = Number(body.monthlyPayment);
    if (![principal, outstanding, monthlyPayment].every((value) => Number.isFinite(value) && value >= 0)) {
      return NextResponse.json({ error: "Loan amounts must be valid non-negative numbers." }, { status: 400 });
    }
    const name = body.name.trim();
    const customer = {
      customerId: `LD-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      ownerId: user.userId,
      name,
      initials: name.split(/\s+/).map((part: string) => part[0]).join("").slice(0, 2).toUpperCase(),
      phone: body.phone.trim(), email: body.email.trim().toLowerCase(), loanType: body.loanType.trim(),
      principal, outstanding, monthlyPayment,
      status: body.status === "Due soon" || body.status === "Overdue" ? body.status : "On track",
      nextDue: typeof body.nextDue === "string" ? body.nextDue : new Date().toISOString().slice(0, 10),
      joinedAt: new Date().toISOString().slice(0, 10),
      createdAt: new Date(), updatedAt: new Date(),
    };
    await (await customerCollection()).insertOne(customer);
    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create customer.";
    if (message === "Unauthorized") return NextResponse.json({ error: message }, { status: 401 });
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Customer details are not valid JSON." }, { status: 400 });
    console.error("Unable to create customer:", error);
    return NextResponse.json({ error: "Could not save the customer to MongoDB. Your form is still here—please retry." }, { status: 503 });
  }
}
