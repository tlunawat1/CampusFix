import type { MaintenanceRequestSummary } from "@campusfix/shared";
import { ChevronRightRegular } from "@fluentui/react-icons";
import { Link } from "react-router-dom";
import { PriorityBadge } from "./PriorityBadge";

export function RequestTable({ items }: { items: MaintenanceRequestSummary[] }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">✓</div>
        <h3>No requests to show</h3>
        <p>Try changing your filters, or report a new maintenance issue.</p>
        <Link className="text-link" to="/requests/new">Create a request</Link>
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="request-table">
        <thead>
          <tr><th>Request</th><th>Location</th><th>Priority</th><th>Status</th><th aria-label="Open" /></tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link to={`/requests/${item.id}`} className="request-title">{item.title}</Link>
                <span className="mobile-meta">{item.category}</span>
              </td>
              <td>{item.location}</td>
              <td><PriorityBadge priority={item.priority} /></td>
              <td><span className={`status status-${item.status.toLowerCase().replaceAll(" ", "-")}`}>{item.status}</span></td>
              <td><Link aria-label={`Open ${item.title}`} to={`/requests/${item.id}`}><ChevronRightRegular /></Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
