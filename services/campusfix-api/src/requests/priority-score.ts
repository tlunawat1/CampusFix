import type { PriorityBand, PriorityBreakdown } from "@campusfix/shared";

export function priorityBand(total: number): PriorityBand {
  if (total >= 85) return "Critical";
  if (total >= 60) return "High";
  if (total >= 35) return "Medium";
  return "Low";
}

export function calculatePriority(
  severity: number,
  safetyImpact: number,
  createdAt: Date | string,
  now = new Date(),
): PriorityBreakdown {
  const ageDays = Math.max(
    0,
    Math.floor((now.getTime() - new Date(createdAt).getTime()) / 86_400_000),
  );
  const breakdown = {
    severity: severity * 10,
    safetyImpact: safetyImpact * 15,
    age: Math.min(ageDays, 30),
  };
  const total = breakdown.severity + breakdown.safetyImpact + breakdown.age;
  return { ...breakdown, total, band: priorityBand(total) };
}
