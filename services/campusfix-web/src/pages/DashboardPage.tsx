import { ArrowRightRegular, CheckmarkCircleRegular, ClockRegular, WarningRegular } from "@fluentui/react-icons";
import { Link } from "react-router-dom";
import { api } from "../api";
import { RequestTable } from "../components/RequestTable";
import { useAsync } from "../hooks/useAsync";

export function DashboardPage() {
  const { data, error, loading } = useAsync(() => api.getDashboard());
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="page">
      <section className="page-heading dashboard-heading">
        <div><p className="eyebrow">{today}</p><h1>Facilities operations</h1><p>Here’s what needs attention across campus today.</p></div>
        <div className="score-key"><span>Priority score</span><strong>Severity + safety + age</strong><small>Transparent and updated daily</small></div>
      </section>

      {error && <div className="error-banner"><WarningRegular /><div><strong>Couldn’t load operations data</strong><span>{error.message}</span></div></div>}
      {loading ? <DashboardSkeleton /> : data && (
        <>
          <section className="metric-grid" aria-label="Workload metrics">
            <article><span className="metric-icon teal"><span aria-hidden="true">≡</span></span><div><span>Open requests</span><strong>{data.metrics.openRequests}</strong><small>Across all campus buildings</small></div></article>
            <article><span className="metric-icon orange"><WarningRegular /></span><div><span>Critical priority</span><strong>{data.metrics.criticalPriority}</strong><small className="urgent">Needs attention</small></div></article>
            <article><span className="metric-icon blue"><ClockRegular /></span><div><span>In progress</span><strong>{data.metrics.inProgress}</strong><small>Assigned to maintenance teams</small></div></article>
            <article><span className="metric-icon green"><CheckmarkCircleRegular /></span><div><span>Avg. resolution</span><strong>{data.metrics.averageResolutionDays}<em> days</em></strong><small>Resolved in the last 30 days</small></div></article>
          </section>
          <section className="panel queue-panel">
            <div className="panel-heading"><div><p className="eyebrow">Priority queue</p><h2>Highest-priority open requests</h2></div><Link to="/requests">View all requests <ArrowRightRegular /></Link></div>
            <RequestTable items={data.priorityQueue} />
          </section>
          <section className="attention-strip">
            <span className="metric-icon orange"><WarningRegular /></span>
            <div><strong>{data.metrics.criticalPriority} safety-critical requests are awaiting action</strong><span>Review hazards and confirm triage before the end of shift.</span></div>
            <Link to="/requests">Review critical queue <ArrowRightRegular /></Link>
          </section>
        </>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return <div className="skeleton-grid" aria-label="Loading dashboard">{[1, 2, 3, 4].map((item) => <div key={item} />)}</div>;
}
