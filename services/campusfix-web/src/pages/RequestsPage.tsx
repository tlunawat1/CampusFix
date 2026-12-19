import { Input, Button } from "@fluentui/react-components";
import { AddRegular, SearchRegular, WarningRegular } from "@fluentui/react-icons";
import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import type { RequestFilters, RequestStatus } from "@campusfix/shared";
import { api } from "../api";
import { RequestTable } from "../components/RequestTable";
import { useAsync } from "../hooks/useAsync";

export function RequestsPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RequestStatus | undefined>();
  const [sort, setSort] = useState<NonNullable<RequestFilters["sort"]>>("priority");
  const { data, error, loading } = useAsync(
    () => api.listRequests({ search: query || undefined, status, sort }),
    [query, status, sort],
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    setQuery(search);
  }

  return (
    <div className="page">
      <section className="page-heading action-heading">
        <div><p className="eyebrow">Maintenance operations</p><h1>Requests</h1><p>Find, prioritize, and move campus issues forward.</p></div>
        <Link className="primary-link" to="/requests/new"><AddRegular /> New request</Link>
      </section>
      <section className="panel">
        <form className="filter-bar" onSubmit={submit}>
          <Input size="large" contentBefore={<SearchRegular />} placeholder="Search request or location" value={search} onChange={(_, data) => setSearch(data.value)} />
          <select aria-label="Status" value={status ?? ""} onChange={(event) => setStatus((event.target.value || undefined) as RequestStatus | undefined)}>
            <option value="">All statuses</option><option>Reported</option><option>Triaged</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
          </select>
          <select aria-label="Sort" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="priority">Priority: highest first</option><option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          </select>
          <Button type="submit" appearance="primary">Apply</Button>
        </form>
        <div className="result-summary"><strong>{data?.total ?? 0} requests</strong><span>Stable priority ordering</span></div>
        {error && <div className="error-banner"><WarningRegular /><div><strong>Couldn’t load requests</strong><span>{error.message}</span></div></div>}
        {loading ? <div className="table-skeleton" /> : data && <RequestTable items={data.items} />}
      </section>
    </div>
  );
}
