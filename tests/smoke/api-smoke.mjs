import assert from "node:assert/strict";

const baseUrl = process.env.API_URL ?? "http://localhost:3000/api";

async function call(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "content-type": "application/json", ...options.headers },
  });
  const body = await response.json();
  return { response, body };
}

const health = await call("/health");
assert.equal(health.response.status, 200);
assert.deepEqual(health.body, { status: "ok", services: { database: "up" } });

const emptyList = await call("/requests?page=1&pageSize=20");
assert.equal(emptyList.response.status, 200);
const initialTotal = emptyList.body.total;

const initialDashboard = await call("/dashboard");
assert.equal(initialDashboard.response.status, 200);
const initialOpenRequests = initialDashboard.body.metrics.openRequests;

const invalidCreate = await call("/requests", {
  method: "POST",
  body: JSON.stringify({ title: "x" }),
});
assert.equal(invalidCreate.response.status, 422);
assert.equal(invalidCreate.body.error.code, "VALIDATION_ERROR");

const created = await call("/requests", {
  method: "POST",
  body: JSON.stringify({
    title: "Loose handrail integration check",
    description: "Handrail moves several centimetres during the integration check.",
    location: "Admin Building East Stairwell",
    category: "Structural",
    severity: 4,
    safetyImpact: 2,
  }),
});
assert.equal(created.response.status, 201);
assert.equal(created.body.item.status, "Reported");
const id = created.body.item.id;

const detail = await call(`/requests/${id}`);
assert.equal(detail.response.status, 200);
assert.equal(detail.body.item.history.length, 1);

const updated = await call(`/requests/${id}`, {
  method: "PATCH",
  body: JSON.stringify({ location: "Admin Building, East Stairwell" }),
});
assert.equal(updated.response.status, 200);
assert.equal(updated.body.item.location, "Admin Building, East Stairwell");

const transitioned = await call(`/requests/${id}/status`, {
  method: "PATCH",
  body: JSON.stringify({ status: "Triaged", note: "Verified by integration smoke test" }),
});
assert.equal(transitioned.response.status, 200);
assert.equal(transitioned.body.item.status, "Triaged");
assert.equal(transitioned.body.item.history.length, 2);

const invalidTransition = await call(`/requests/${id}/status`, {
  method: "PATCH",
  body: JSON.stringify({ status: "Closed" }),
});
assert.equal(invalidTransition.response.status, 409);
assert.equal(invalidTransition.body.error.code, "INVALID_STATUS_TRANSITION");

const populatedList = await call("/requests?status=Triaged&page=1&pageSize=20");
assert.equal(populatedList.response.status, 200);
assert.ok(populatedList.body.items.some((item) => item.id === id));

const dashboard = await call("/dashboard");
assert.equal(dashboard.response.status, 200);
assert.equal(dashboard.body.metrics.openRequests, initialOpenRequests + 1);
assert.equal(typeof dashboard.body.metrics.criticalPriority, "number");

const finalList = await call("/requests?page=1&pageSize=100");
assert.equal(finalList.response.status, 200);
assert.equal(finalList.body.total, initialTotal + 1);

const missing = await call("/requests/00000000-0000-0000-0000-000000000000");
assert.equal(missing.response.status, 404);
assert.equal(missing.body.error.code, "REQUEST_NOT_FOUND");

console.log("API smoke passed: all 7 routes and key error responses verified.");
