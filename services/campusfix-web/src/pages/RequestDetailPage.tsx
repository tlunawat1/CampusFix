import { Button, Textarea } from "@fluentui/react-components";
import { ArrowLeftRegular, CalendarRegular, LocationRegular, WarningRegular } from "@fluentui/react-icons";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { RequestStatus } from "@campusfix/shared";
import { api } from "../api";
import { PriorityBadge } from "../components/PriorityBadge";
import { useAsync } from "../hooks/useAsync";

const next: Partial<Record<RequestStatus, RequestStatus>> = {
  Reported: "Triaged", Triaged: "In Progress", "In Progress": "Resolved", Resolved: "Closed",
};

export function RequestDetailPage() {
  const { id = "req-1042" } = useParams();
  const { data, error, loading } = useAsync(() => api.getRequest(id), [id]);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) return <div className="page"><div className="detail-skeleton" /></div>;
  if (error || !data) return <div className="page"><div className="error-banner"><WarningRegular /><strong>{error?.message ?? "Request not found"}</strong></div></div>;
  const target = next[data.status];

  async function transition() {
    if (!target) return;
    setSaving(true);
    await api.updateStatus(id, target, note);
    window.location.reload();
  }

  return (
    <div className="page">
      <Link to="/requests" className="back-link"><ArrowLeftRegular /> Back to requests</Link>
      <section className="detail-heading">
        <div><div className="detail-meta"><span>{data.id.toUpperCase()}</span><span className={`status status-${data.status.toLowerCase().replaceAll(" ", "-")}`}>{data.status}</span></div><h1>{data.title}</h1><p><LocationRegular /> {data.location} <span>•</span> <CalendarRegular /> Reported {new Date(data.createdAt).toLocaleDateString()}</p></div>
        <PriorityBadge priority={data.priority} />
      </section>
      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel detail-card"><p className="eyebrow">Description</p><p className="description">{data.description}</p><div className="tag-row"><span>{data.category}</span><span>Severity {data.severity}/5</span><span>Safety {data.safetyImpact}/3</span></div></section>
          <section className="panel detail-card">
            <div className="panel-heading"><div><p className="eyebrow">Workflow</p><h2>Request history</h2></div></div>
            <ol className="timeline">{data.history.map((event) => <li key={event.id}><span /><div><strong>{event.status}</strong><small>{new Date(event.createdAt).toLocaleString()}</small>{event.note && <p>{event.note}</p>}</div></li>)}</ol>
          </section>
        </div>
        <aside>
          <section className="panel score-card">
            <p className="eyebrow">Priority calculation</p><h2>{data.priority.total}<small> / 125</small></h2>
            <div className="score-bar"><span style={{ width: `${(data.priority.total / 125) * 100}%` }} /></div>
            <dl><div><dt>Severity</dt><dd>{data.severity} × 10 <strong>{data.priority.severity}</strong></dd></div><div><dt>Safety impact</dt><dd>{data.safetyImpact} × 15 <strong>{data.priority.safetyImpact}</strong></dd></div><div><dt>Request age</dt><dd>Capped at 30 <strong>{data.priority.age}</strong></dd></div></dl>
            <p className="score-explainer">The score is deterministic, transparent, and recalculated daily.</p>
          </section>
          <section className="panel action-card">
            <p className="eyebrow">Next action</p><h2>{target ? `Move to ${target}` : "Workflow complete"}</h2>
            {target && <><Textarea placeholder="Add an operational note (optional)" value={note} onChange={(_, value) => setNote(value.value)} /><Button appearance="primary" size="large" onClick={transition} disabled={saving}>{saving ? "Updating…" : `Confirm ${target}`}</Button></>}
          </section>
        </aside>
      </div>
    </div>
  );
}
