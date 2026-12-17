"use client";

import { Customer } from "@/lib/types";
import { ArrowUpRight, Ellipsis, Users } from "lucide-react";

const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export function CustomerTable({ customers, onEdit, onDelete }: { customers: Customer[]; onEdit: (customer: Customer) => void; onDelete: (customer: Customer) => void }) {
  if (!customers.length) return <div className="empty-card"><Users size={28} /><h3>No customers found</h3><p>Add a customer or try a different search.</p></div>;
  return <div className="table-card"><div className="table-scroll"><table><thead><tr><th>Customer</th><th>Loan type</th><th>Outstanding</th><th>Next payment</th><th>Status</th><th>Actions</th></tr></thead><tbody>{customers.map((customer, index) => <tr key={customer.customerId} className="table-row" style={{ animationDelay: `${index * 45}ms` }}><td><div className="customer-name"><span className={`customer-avatar tone-${index % 4}`}>{customer.initials}</span><span><strong>{customer.name}</strong><small>{customer.customerId}</small></span></div></td><td>{customer.loanType}</td><td className="money-cell">{money(customer.outstanding)}</td><td>{formatDate(customer.nextDue)}</td><td><span className={`status status-${customer.status.toLowerCase().replace(" ", "-")}`}>{customer.status}</span></td><td><div className="row-actions">{customer.isSample ? <span className="sample-label">Demo</span> : <><button className="small-action" onClick={() => onEdit(customer)}>Edit</button><button className="small-action danger-action" onClick={() => onDelete(customer)}>Delete</button></>}</div></td></tr>)}</tbody></table></div></div>;
}

export function DashboardPanels({ customers }: { customers: Customer[] }) {
  const upcoming = [...customers].filter((customer) => customer.status !== "Overdue").sort((a, b) => a.nextDue.localeCompare(b.nextDue)).slice(0, 4);
  const total = customers.reduce((sum, customer) => sum + customer.monthlyPayment, 0);
  return <section className="overview-bottom"><article className="panel-card progress-card"><div className="panel-heading"><div><h2>Monthly collection plan</h2><p>Expected repayments from all customers</p></div><span className="panel-icon"><ArrowUpRight size={17} /></span></div><div className="collection-total">{money(total)}<span> / month</span></div><div className="progress-track"><span style={{ width: customers.length ? "72%" : "0%" }} /></div><div className="progress-label"><span>Plan progress</span><strong>{customers.length ? "72%" : "0%"}</strong></div></article>
    <article className="panel-card payments-card"><div className="panel-heading"><div><h2>Upcoming payments</h2><p>Next payment dates</p></div><span className="panel-icon"><Ellipsis size={18} /></span></div>{upcoming.length ? upcoming.map((customer) => <div className="payment-line" key={customer.customerId}><span className="payment-day">{formatDate(customer.nextDue)}</span><span className="payment-customer"><strong>{customer.name}</strong><small>{customer.loanType}</small></span><strong>{money(customer.monthlyPayment)}</strong></div>) : <p className="muted">No upcoming payments yet.</p>}</article></section>;
}

export function ReportPage({ title, description, customers, mode }: { title: string; description: string; customers: Customer[]; mode: "loans" | "payments" | "reports" }) {
  const rows = mode === "loans" ? customers : mode === "payments" ? [...customers].sort((a, b) => a.nextDue.localeCompare(b.nextDue)) : customers;
  return <div className="report-card"><div className="section-heading"><div><h2>{title}</h2><p>{description}</p></div></div><div className="report-summary"><div><small>Total accounts</small><strong>{customers.length}</strong></div><div><small>Total principal</small><strong>{money(customers.reduce((sum, customer) => sum + customer.principal, 0))}</strong></div><div><small>Outstanding</small><strong>{money(customers.reduce((sum, customer) => sum + customer.outstanding, 0))}</strong></div></div><div className="report-list">{rows.length ? rows.map((customer) => <div className="report-row" key={customer.customerId}><span><strong>{customer.name}</strong><small>{customer.loanType} · {customer.customerId}</small></span><span className="report-right"><strong>{mode === "payments" ? money(customer.monthlyPayment) : money(customer.outstanding)}</strong><small>{mode === "payments" ? `Due ${formatDate(customer.nextDue)}` : customer.status}</small></span></div>) : <div className="empty-card"><Users size={26} /><p>No records to show yet.</p></div>}</div></div>;
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
