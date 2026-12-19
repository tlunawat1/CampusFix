import assert from "node:assert/strict";

const webOrigin = process.env.WEB_URL ?? "http://localhost:5173";
const apiOrigin = process.env.API_URL ?? "http://localhost:3000";

const page = await fetch(webOrigin);
assert.equal(page.status, 200);
const html = await page.text();
assert.match(html, /<div id="root"><\/div>/);

const entry = await fetch(`${webOrigin}/src/main.tsx`);
assert.equal(entry.status, 200);
assert.match(await entry.text(), /App/);

const dashboard = await fetch(`${apiOrigin}/api/dashboard`, {
  headers: { Origin: webOrigin },
});
assert.equal(dashboard.status, 200);
assert.equal(dashboard.headers.get("access-control-allow-origin"), webOrigin);
const body = await dashboard.json();
assert.equal(typeof body.metrics.openRequests, "number");
assert.ok(Array.isArray(body.priorityQueue));

console.log("Web/API smoke passed: React served and live API accepted the frontend origin.");
