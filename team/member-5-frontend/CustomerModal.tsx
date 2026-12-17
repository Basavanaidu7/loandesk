"use client";

import { FormEvent, useState } from "react";
import { Customer } from "@/lib/types";
import { X } from "lucide-react";

type FormValues = {
  name: string; email: string; phone: string; loanType: string;
  principal: string; outstanding: string; monthlyPayment: string; nextDue: string;
};

const blank: FormValues = { name: "", email: "", phone: "", loanType: "Personal loan", principal: "", outstanding: "", monthlyPayment: "", nextDue: "" };

export function CustomerModal({ customer, onClose, onSaved }: { customer?: Customer; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<FormValues>(customer ? {
    name: customer.name, email: customer.email, phone: customer.phone, loanType: customer.loanType,
    principal: String(customer.principal), outstanding: String(customer.outstanding), monthlyPayment: String(customer.monthlyPayment), nextDue: customer.nextDue,
  } : blank);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function change(field: keyof FormValues, value: string) { setForm((current) => ({ ...current, [field]: value })); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch(customer ? `/api/customers/${encodeURIComponent(customer.customerId)}` : "/api/customers", {
        method: customer ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, principal: Number(form.principal), outstanding: Number(form.outstanding), monthlyPayment: Number(form.monthlyPayment) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save customer.");
      onSaved(); onClose();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save customer."); }
    finally { setSaving(false); }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="customer-modal animate-in" onSubmit={submit}>
        <div className="modal-heading"><div><span className="eyebrow">CUSTOMER RECORD</span><h2>{customer ? "Edit customer" : "Add a customer"}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
        <div className="form-grid">
          <label className="wide-field">Full name<input value={form.name} onChange={(event) => change("name", event.target.value)} placeholder="Customer name" required /></label>
          <label>Email<input type="email" value={form.email} onChange={(event) => change("email", event.target.value)} placeholder="name@email.com" required /></label>
          <label>Phone<input value={form.phone} onChange={(event) => change("phone", event.target.value)} placeholder="+91 98765 43210" required /></label>
          <label>Loan type<select value={form.loanType} onChange={(event) => change("loanType", event.target.value)}><option>Personal loan</option><option>Business loan</option><option>Home improvement</option><option>Vehicle loan</option><option>Education loan</option></select></label>
          <label>Loan amount<input type="number" min="0" step="1" value={form.principal} onChange={(event) => change("principal", event.target.value)} placeholder="250000" required /></label>
          <label>Amount remaining<input type="number" min="0" step="1" value={form.outstanding} onChange={(event) => change("outstanding", event.target.value)} placeholder="180000" required /></label>
          <label>Monthly payment<input type="number" min="0" step="1" value={form.monthlyPayment} onChange={(event) => change("monthlyPayment", event.target.value)} placeholder="12500" required /></label>
          <label>Next payment date<input type="date" value={form.nextDue} onChange={(event) => change("nextDue", event.target.value)} /></label>
        </div>
        {error && <div className="alert-error">{error}</div>}
        <div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-blue" disabled={saving}>{saving ? "Saving…" : customer ? "Save changes" : "Add customer"}</button></div>
      </form>
    </div>
  );
}
