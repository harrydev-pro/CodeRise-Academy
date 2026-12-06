import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Banknote, Clock3, CreditCard, Wallet } from "lucide-react";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import { PageHeader, Pagination, SelectField, StatCard, StatusBadge, TableWrap, Tabs, TextField } from "../../components/ui";
import { useApiResource } from "../../hooks/useApiResource";
import { queryString } from "../../services/api/api";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import AdminCompetitionPayments from "./community/review/AdminCompetitionPayments";

// The single admin Payments screen. Three tabs (?tab=):
//   all        every Paystack payment (GET /admin/payments)
//   courses    program fees and video courses (GET /admin/payments?scope=courses)
//   community  competition entries and Premium subscriptions, with verify and refund
//              (GET /admin/community/payments; the old /admin/community/payments page redirects here)
// All amounts are in naira (₦).
const SECTIONS = [
  { value: "all", label: "All" },
  { value: "courses", label: "Courses & programs" },
  { value: "community", label: "Community (competitions & premium)" },
];

const TYPES = {
  all: [
    { value: "", label: "Everything" },
    { value: "application", label: "Program fees" },
    { value: "course", label: "Video courses" },
    { value: "competition", label: "Competition entries" },
    { value: "premium", label: "Premium subscriptions" },
  ],
  courses: [
    { value: "", label: "Everything" },
    { value: "application", label: "Program fees" },
    { value: "course", label: "Video courses" },
  ],
};

const STATUSES = [
  { value: "", label: "All" },
  { value: "successful", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];
const STATUS_LABELS = { successful: "Paid", pending: "Payment Pending", failed: "Payment Failed", abandoned: "Payment Failed", refunded: "Refunded" };

const COMMUNITY_TYPES = new Set(["competition", "premium"]);

function itemLink(payment) {
  if (payment.type === "application" || payment.applicationId) {
    const query = payment.email || payment.studentEmail || payment.applicationId;
    return { to: `/admin/applications${queryString({ q: query })}`, label: payment.programTitle || payment.itemTitle || "Program application" };
  }
  if (payment.courseId) return { to: `/admin/video-courses/${payment.courseId}`, label: payment.courseTitle || payment.itemTitle || "Video course" };
  if (COMMUNITY_TYPES.has(payment.type)) {
    return { to: `/admin/payments${queryString({ tab: "community", q: payment.reference })}`, label: payment.itemTitle || "Community payment" };
  }
  return { to: "", label: payment.itemTitle || "—" };
}

export default function AdminPayments() {
  const [params, setParams] = useSearchParams();
  const tab = SECTIONS.some((item) => item.value === params.get("tab")) ? params.get("tab") : "all";
  // Each tab has its own filters, so switching tabs starts from a clean URL.
  const switchTab = (next) => setParams(next === "all" ? {} : { tab: next }, { replace: true });

  return (
    <section className="admin-page admin-core">
      <PageHeader eyebrow="FINANCE" title="Payments" description="Every payment made through Paystack, in naira (₦): program fees, video courses, competition entries and Premium subscriptions." />
      <Tabs value={tab} onChange={switchTab} label="Payment type" tabs={SECTIONS} />
      {tab === "community" ? <AdminCompetitionPayments embedded /> : <PaymentList key={tab} scope={tab} params={params} setParams={setParams} />}
    </section>
  );
}

function PaymentList({ scope, params, setParams }) {
  const [search, setSearch] = useState(params.get("q") || "");
  const filters = { status: params.get("status") || "", type: params.get("type") || "", q: params.get("q") || "", page: params.get("page") || "1" };
  const query = { ...filters, scope: scope === "courses" ? "courses" : "" };
  const { data, loading, error, reload } = useApiResource(`/admin/payments${queryString(query)}`, null, null);
  const update = (changes) => setParams(
    Object.fromEntries(Object.entries({ tab: scope === "all" ? "" : scope, ...filters, page: "1", ...changes }).filter(([key, value]) => value && !(key === "page" && value === "1"))),
    { replace: true },
  );
  const summary = data?.summary || {};
  const base = scope === "all" ? "/admin/payments?" : `/admin/payments?tab=${scope}&`;

  return (
    <>
      {data && (
        <div className="ui-grid ui-grid-stats cr-stagger">
          <StatCard label="Collected" value={formatCurrency(summary.collected ?? 0, summary.currency || "NGN")} icon={Wallet} tone="green" />
          <StatCard label="Paid program fees" value={summary.paidApplications ?? 0} icon={Banknote} to={`${base}type=application&status=successful`} />
          <StatCard label="Approved, awaiting payment" value={summary.awaitingPayment ?? 0} icon={Clock3} tone="amber" to="/admin/applications?status=Approved&paymentStatus=unpaid" />
          <StatCard label="Failed or abandoned" value={summary.failed ?? 0} icon={CreditCard} tone="red" to={`${base}status=failed`} />
        </div>
      )}

      <Tabs value={filters.status} onChange={(status) => update({ status })} label="Filter by payment status"
        tabs={STATUSES.map((option) => ({ ...option, count: option.value ? data?.statusCounts?.[option.value] : undefined }))} />
      <form className="ui-toolbar" onSubmit={(event) => { event.preventDefault(); update({ q: search.trim() }); }}>
        <TextField label="Search" type="search" value={search} onChange={setSearch} placeholder="Name, email, or reference" />
        <SelectField label="Type" value={filters.type} onChange={(type) => update({ type })} options={TYPES[scope] ?? TYPES.all} />
        <button type="submit" className="btn btn-primary ui-toolbar-fixed">Search</button>
      </form>

      {loading ? <Loader label="Loading payments…" /> : error ? <ErrorMessage message={error} onRetry={reload} /> : !data?.payments?.length ? <p className="muted-text">No payments match these filters.</p> : (
        <>
          <TableWrap>
            <table className="ui-table">
              <thead><tr><th>Date</th><th>Student</th><th>For</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
              <tbody>
                {data.payments.map((payment) => {
                  const item = itemLink(payment);
                  return (
                    <tr key={payment.id || payment.reference}>
                      <td>{formatDate(payment.paidAt || payment.createdAt)}</td>
                      <td>
                        {payment.userId ? <Link className="text-link" to={`/admin/users/${payment.userId}`}>{payment.studentName || payment.email || "Student"}</Link> : (payment.studentName || payment.email || "—")}
                      </td>
                      <td>{item.to ? <Link className="text-link" to={item.to}>{item.label}</Link> : item.label}</td>
                      <td>{formatCurrency(payment.amount, payment.currency || "NGN")}</td>
                      <td><StatusBadge status={STATUS_LABELS[payment.status] || payment.status} /></td>
                      <td>{payment.reference || "—"}{payment.method === "manual" && <small className="ui-hint"> · recorded by {payment.recordedBy || "admin"}</small>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
          <Pagination pagination={data.pagination} onPage={(page) => update({ page: String(page) })} />
        </>
      )}
    </>
  );
}
