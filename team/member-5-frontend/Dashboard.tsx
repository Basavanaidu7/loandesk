"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, CircleHelp, CreditCard, FileText, LayoutDashboard, LogOut, Plus, Search, Settings, Users, WalletCards, Download } from "lucide-react";
import { Customer } from "@/lib/types";
import { CustomerModal } from "@/team/member-5-frontend/CustomerModal";
import { CustomerTable, DashboardPanels, ReportPage } from "@/team/member-5-frontend/DashboardPages";

type User = { userId?: string; id?: string; email: string };
type Page = "Overview" | "Customers" | "Loans" | "Repayments" | "Reports" | "Settings" | "Help";

const navigation = [
  { label: "Overview" as Page, icon: LayoutDashboard },
  { label: "Customers" as Page, icon: Users },
  { label: "Loans" as Page, icon: WalletCards },
  { label: "Repayments" as Page, icon: CreditCard },
  { label: "Reports" as Page, icon: FileText },
];
const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export function Dashboard({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [page, setPage] = useState<Page>("Overview");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [modalCustomer, setModalCustomer] = useState<Customer | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const loadCustomers = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/customers");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load customers.");
      setCustomers(data);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load customers."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadCustomers(); }, [loadCustomers]);

  const filteredCustomers = useMemo(() => customers.filter((customer) => {
    const matchesText = `${customer.name} ${customer.customerId} ${customer.email} ${customer.phone} ${customer.loanType}`.toLowerCase().includes(search.toLowerCase());
    return matchesText && (filter === "All statuses" || customer.status === filter);
  }), [customers, search, filter]);

  const totalOutstanding = customers.reduce((sum, customer) => sum + customer.outstanding, 0);
  const monthlyPayments = customers.reduce((sum, customer) => sum + customer.monthlyPayment, 0);
  const overdueCount = customers.filter((customer) => customer.status === "Overdue").length;

  async function deleteCustomer(customer: Customer) {
    if (customer.isSample) return setError("Demo customers are read-only.");
    if (!window.confirm(`Delete ${customer.name}? This cannot be undone.`)) return;
    const response = await fetch(`/api/customers/${encodeURIComponent(customer.customerId)}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) return setError(data.error || "Could not delete customer.");
    setCustomers((current) => current.filter((item) => item.customerId !== customer.customerId));
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    onSignOut();
  }

  function openNewCustomer() { setModalCustomer(null); setModalOpen(true); }

  function downloadCsv() {
    const columns = ["Customer ID", "Name", "Email", "Phone", "Loan type", "Principal", "Outstanding", "Monthly payment", "Status", "Next due"];
    const rows = filteredCustomers.map((c) => [c.customerId, c.name, c.email, c.phone, c.loanType, c.principal, c.outstanding, c.monthlyPayment, c.status, c.nextDue]);
    const csv = [columns, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a"); link.href = url; link.download = "lendwise-customers.csv"; link.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo"><span className="logo-icon">L</span> LENDWISE</div>
        <div className="workspace"><span className="workspace-icon">N</span><span><strong>Northstar Finance</strong><small>Team workspace</small></span></div>
        <div className="nav-heading">MAIN MENU</div>
        <nav className="navigation">{navigation.map(({ label, icon: Icon }) => <button key={label} className={`nav-button ${page === label ? "selected" : ""}`} onClick={() => setPage(label)}><Icon size={18} />{label}{label === "Customers" && <span className="nav-count">{customers.length}</span>}</button>)}</nav>
        <div className="nav-heading second-heading">SUPPORT</div>
        <button className={`nav-button ${page === "Settings" ? "selected" : ""}`} onClick={() => setPage("Settings")}><Settings size={18} />Settings</button>
        <button className={`nav-button ${page === "Help" ? "selected" : ""}`} onClick={() => setPage("Help")}><CircleHelp size={18} />Help & guide</button>
        <div className="sidebar-bottom"><div className="help-card"><strong>Loan desk tip</strong><p>Keep customer records up to date to track repayments clearly.</p><button onClick={() => setPage("Help")}>Open quick guide <ArrowUpRight size={13} /></button></div>
          <button className="profile-row" onClick={signOut}><span className="user-avatar">{user.email.slice(0, 1).toUpperCase()}</span><span className="profile-info"><strong>{user.email}</strong><small>Signed in</small></span><LogOut size={16} /></button></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb">Loan desk <span>/</span> <strong>{page}</strong></div><div className="top-actions"><div className="mini-search"><Search size={15} /><input aria-label="Search customers" placeholder="Search customers" value={search} onChange={(event) => setSearch(event.target.value)} /></div><button className="icon-button" onClick={() => setNoticeOpen(!noticeOpen)} aria-label="Notifications"><Bell size={18} /><span className="notification-dot" /></button><span className="user-avatar top-avatar">{user.email.slice(0, 1).toUpperCase()}</span></div>{noticeOpen && <div className="notification-popover"><strong>You’re all caught up</strong><p>New payments will appear here.</p></div>}</header>
        <div className="page-content">
          <div className="page-title-row"><div><span className="eyebrow">YOUR FINANCE WORKSPACE</span><h1>{page === "Overview" ? "Your loan desk, at a glance." : page}</h1><p>{pageDescription(page)}</p></div><div className="page-actions">{(page === "Overview" || page === "Customers") && <button className="button button-blue" onClick={openNewCustomer}><Plus size={17} /> Add customer</button>}</div></div>
          {error && <div className="alert-error page-alert"><span>{error}</span><button onClick={() => setError("")}>Dismiss</button></div>}
          {loading ? <div className="loading-card">Loading customer records…</div> : <>
            {page === "Overview" && <>
              <section className="metric-grid">
                <Metric title="Outstanding balance" value={money(totalOutstanding)} detail="Across all customer loans" icon={<BriefcaseBusiness size={18} />} accent="blue" />
                <Metric title="Monthly payments" value={money(monthlyPayments)} detail="Expected this month" icon={<ArrowDownLeft size={18} />} accent="violet" />
                <Metric title="Customers" value={String(customers.length).padStart(2, "0")} detail="In your loan book" icon={<Users size={18} />} accent="cyan" />
                <Metric title="Past due" value={String(overdueCount)} detail={overdueCount ? "Needs a follow-up" : "All payments on track"} icon={<Activity size={18} />} accent="orange" />
              </section>
              <div className="section-heading"><div><h2>Recent customers</h2><p>Your latest customer records</p></div><button className="button button-quiet" onClick={() => setPage("Customers")}>View all customers <ArrowRight size={15} /></button></div>
              <CustomerTable customers={filteredCustomers.slice(0, 5)} onEdit={(customer) => { setModalCustomer(customer); setModalOpen(true); }} onDelete={deleteCustomer} />
              <DashboardPanels customers={customers} />
            </>}
            {page === "Customers" && <><div className="toolbar"><div className="search-box"><Search size={16} /><input placeholder="Search name, phone, or customer ID" value={search} onChange={(event) => setSearch(event.target.value)} /></div><select className="filter-select" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All statuses</option><option>On track</option><option>Due soon</option><option>Overdue</option></select><button className="button button-quiet" onClick={downloadCsv}><Download size={16} /> Export CSV</button></div><CustomerTable customers={filteredCustomers} onEdit={(customer) => { setModalCustomer(customer); setModalOpen(true); }} onDelete={deleteCustomer} /></>}
            {page === "Loans" && <ReportPage title="Loan portfolio" description="Principal and remaining balances by customer." customers={customers} mode="loans" />}
            {page === "Repayments" && <ReportPage title="Payment schedule" description="Upcoming monthly repayments and account status." customers={customers} mode="payments" />}
            {page === "Reports" && <ReportPage title="Portfolio report" description="A simple summary of your customer loan book." customers={customers} mode="reports" />}
            {page === "Settings" && <div className="simple-panel"><span className="eyebrow">ACCOUNT</span><h2>Signed in as</h2><p>{user.email}</p><p>Your customer records are saved in your MongoDB database and separated by account.</p><button className="button button-quiet" onClick={signOut}><LogOut size={16} /> Sign out</button></div>}
            {page === "Help" && <div className="simple-panel"><span className="eyebrow">QUICK GUIDE</span><h2>Using your loan desk</h2><ol><li>Choose <strong>Add customer</strong> to create a loan record.</li><li>Use search or the status filter to find a customer.</li><li>Select <strong>Edit</strong> to update a record, or <strong>Delete</strong> to remove it.</li><li>Demo customers are read-only examples. Your own records can be edited and deleted.</li></ol></div>}
          </>}
          <footer className="app-footer"><span>Lendwise · MongoDB loan desk</span><span><i /> Your workspace is ready</span></footer>
        </div>
      </main>
      {modalOpen && <CustomerModal customer={modalCustomer ?? undefined} onClose={() => setModalOpen(false)} onSaved={() => { void loadCustomers(); }} />}
    </div>
  );
}

function Metric({ title, value, detail, icon, accent }: { title: string; value: string; detail: string; icon: React.ReactNode; accent: string }) {
  return <article className="metric-card"><div className="metric-top"><span>{title}</span><span className={`metric-icon ${accent}`}>{icon}</span></div><strong className="metric-value">{value}</strong><span className="metric-detail">{detail}</span></article>;
}

function pageDescription(page: Page) {
  const descriptions: Record<Page, string> = {
    Overview: "A clear view of customers, loans, and payments.", Customers: "Add, search, update, and manage your customers.",
    Loans: "See the loan amounts in your portfolio.", Repayments: "Check upcoming payments and overdue accounts.",
    Reports: "Review the key numbers from your loan book.", Settings: "Your account and workspace information.", Help: "A short guide to the main actions in this app.",
  };
  return descriptions[page];
}
