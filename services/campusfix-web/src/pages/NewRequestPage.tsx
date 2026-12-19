import { Button, Input, Label, Textarea } from "@fluentui/react-components";
import { ArrowLeftRegular, CheckmarkCircleRegular } from "@fluentui/react-icons";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export function NewRequestPage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      const item = await api.createRequest({
        title: String(form.get("title")),
        description: String(form.get("description")),
        location: String(form.get("location")),
        category: String(form.get("category")),
        severity: Number(form.get("severity")),
        safetyImpact: Number(form.get("safetyImpact")),
      });
      navigate(`/requests/${item.id}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create request");
      setSaving(false);
    }
  }

  return (
    <div className="page narrow-page">
      <Link to="/requests" className="back-link"><ArrowLeftRegular /> Back to requests</Link>
      <section className="page-heading"><div><p className="eyebrow">Report an issue</p><h1>New maintenance request</h1><p>Give the facilities team enough detail to assess and prioritize the issue.</p></div></section>
      <form className="panel request-form" onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <div className="form-section">
          <span className="step">1</span><div><h2>Issue details</h2><p>Describe what is wrong and where to find it.</p></div>
        </div>
        <div className="field full"><Label htmlFor="title" required>Request title</Label><Input id="title" name="title" required minLength={5} defaultValue="Loose handrail on east stairwell" /></div>
        <div className="form-grid">
          <div className="field"><Label htmlFor="location" required>Location</Label><Input id="location" name="location" required defaultValue="Admin Building, East Stairwell" /></div>
          <div className="field"><Label htmlFor="category" required>Category</Label><select id="category" name="category" defaultValue="Structural"><option>Structural</option><option>Electrical</option><option>Plumbing</option><option>HVAC</option><option>Lighting</option><option>Accessibility</option></select></div>
        </div>
        <div className="field full"><Label htmlFor="description" required>Description</Label><Textarea id="description" name="description" required minLength={10} resize="vertical" defaultValue="Handrail moves several centimetres when used." /><small>Include visible damage, frequency, and access constraints.</small></div>
        <div className="form-section section-divider">
          <span className="step">2</span><div><h2>Priority inputs</h2><p>These values create a transparent priority score.</p></div>
        </div>
        <div className="form-grid">
          <div className="field"><Label htmlFor="severity">Severity</Label><select id="severity" name="severity" defaultValue="4"><option value="1">1 · Minor inconvenience</option><option value="2">2 · Limited impact</option><option value="3">3 · Disruptive</option><option value="4">4 · Major disruption</option><option value="5">5 · Service unavailable</option></select></div>
          <div className="field"><Label htmlFor="safetyImpact">Safety impact</Label><select id="safetyImpact" name="safetyImpact" defaultValue="2"><option value="0">0 · No safety impact</option><option value="1">1 · Potential concern</option><option value="2">2 · Active hazard</option><option value="3">3 · Immediate danger</option></select></div>
        </div>
        <div className="score-preview"><CheckmarkCircleRegular /><div><strong>Estimated score: 70 · High</strong><span>Severity 40 + safety 30 + age 0</span></div></div>
        <div className="form-actions"><Link to="/requests">Cancel</Link><Button type="submit" size="large" appearance="primary" disabled={saving}>{saving ? "Creating…" : "Create request"}</Button></div>
      </form>
    </div>
  );
}
