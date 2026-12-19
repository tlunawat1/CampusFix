import { Badge } from "@fluentui/react-components";
import type { PriorityBreakdown } from "@campusfix/shared";

export function PriorityBadge({ priority }: { priority: PriorityBreakdown }) {
  const color =
    priority.band === "Critical"
      ? "danger"
      : priority.band === "High"
        ? "warning"
        : priority.band === "Medium"
          ? "informative"
          : "subtle";
  return (
    <Badge appearance="tint" color={color} shape="rounded" className="priority-badge">
      <strong>{priority.total}</strong> · {priority.band}
    </Badge>
  );
}
