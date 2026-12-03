import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";

const base = process.env.BLACK_QUEEN_TEST_URL;

test("local HTTP authentication, CSRF, validation, deduplication and concurrent changes", { skip: !base }, async () => {
  const origin = new URL(base).origin;
  assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Only explicit local test servers may be mutated");
  let cookie = "";
  const api = `${origin}/api/black-queen`;
  async function post(body, extraHeaders = {}, authenticated = true) {
    const response = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin, ...(authenticated && cookie ? { Cookie: cookie } : {}), ...extraHeaders }, body: JSON.stringify(body) });
    return { response, body: await response.json() };
  }
  const get = async () => (await (await fetch(api)).json()).stock;
  let stock = await get();
  assert.equal((await post({ action: "sale", revision: stock.revision, operationId: randomUUID() }, {}, false)).response.status, 401);
  assert.equal((await post({ action: "login", password: "wrong" }, { Origin: "https://example.com" })).response.status, 403);
  assert.equal((await post({ action: "login", password: "wrong" })).response.status, 401);
  const login = await post({ action: "login", password: process.env.BLACK_QUEEN_PASSWORD });
  assert.equal(login.response.status, 200);
  const setCookie = login.response.headers.get("set-cookie");
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=strict/i);
  cookie = setCookie.split(";")[0];
  assert.equal((await (await fetch(`${api}?session=1`, { headers: { Cookie: cookie } })).json()).authenticated, true);
  assert.equal((await post({ action: "set", quantity: 1.5, revision: stock.revision, operationId: randomUUID() })).response.status, 400);
  const operation = { action: "set", quantity: 42, revision: stock.revision, operationId: randomUUID() };
  const saved = await post(operation);
  assert.equal(saved.response.status, 200);
  assert.equal(saved.body.stock.remaining, 42);
  const retry = await post(operation);
  assert.equal(retry.body.stock.revision, saved.body.stock.revision);
  stock = saved.body.stock;
  const simultaneous = await Promise.all([post({ action: "sale", revision: stock.revision, operationId: randomUUID() }), post({ action: "sale", revision: stock.revision, operationId: randomUUID() })]);
  assert.deepEqual(simultaneous.map((r) => r.response.status).sort(), [200, 409]);
  assert.equal((await get()).remaining, 41);
  async function change(action, quantity) {
    stock = await get();
    return post({ action, quantity, revision: stock.revision, operationId: randomUUID() });
  }
  assert.equal((await change("set", 999)).body.stock.remaining, 999);
  assert.equal((await change("restore")).response.status, 409);
  assert.equal((await change("set", 0)).body.stock.remaining, 0);
  assert.equal((await change("sale")).response.status, 409);
  assert.equal((await change("restore")).body.stock.remaining, 1);
  assert.equal((await change("reset")).body.stock.remaining, 30);
  const publicRead = await fetch(api);
  assert.match(publicRead.headers.get("cache-control"), /no-store/);
  const publicText = await publicRead.text();
  assert.ok(!publicText.includes(process.env.BLACK_QUEEN_PASSWORD));
  assert.equal((await post({ action: "logout" })).response.status, 200);
});
