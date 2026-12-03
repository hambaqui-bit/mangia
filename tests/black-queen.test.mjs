import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { allowLogin, applyChange, changeStock, checkPassword, createSession, getStock, validSession, validateChange, validateStock } from "../lib/black-queen-store.ts";

const initial = { remaining: 30, total: 30, revision: 0, updatedAt: null };
const change = (action, revision) => ({ action, revision, operationId: randomUUID() });

test("only integer stock in the allowed range is accepted", () => {
  assert.deepEqual(validateStock(initial), initial);
  for (const s of [null, { ...initial, remaining: -1 }, { ...initial, remaining: 1000 }, { ...initial, remaining: 31 }, { ...initial, remaining: 1.5 }, { ...initial, total: 1000 }, { ...initial, revision: -1 }, { ...initial, updatedAt: "bad" }]) assert.throws(() => validateStock(s));
  for (const c of [null, change("set", 0), { ...change("set", 0), quantity: -1 }, { ...change("set", 0), quantity: 1000 }, { ...change("set", 0), quantity: "30" }, { ...change("set", 0), quantity: 1.5 }, { ...change("sale", 0), operationId: "bad" }, change("sale", -1)]) assert.throws(() => validateChange(c));
});

test("sales, corrections and reset keep stock within bounds and enforce revision", () => {
  const sold = applyChange(initial, change("sale", 0));
  assert.equal(sold.remaining, 29);
  assert.equal(sold.revision, 1);
  assert.equal(applyChange(sold, change("restore", 1)).remaining, 30);
  assert.equal(applyChange(sold, change("reset", 1)).remaining, 30);
  assert.throws(() => applyChange(sold, change("sale", 0)), (e) => e.status === 409);
  assert.equal(applyChange(initial, change("restore", 0)).remaining, 31);
  assert.equal(applyChange(initial, change("restore", 0)).total, 31);
  assert.equal(applyChange(initial, { ...change("set", 0), quantity: 60 }).remaining, 60);
  assert.equal(applyChange(initial, { ...change("set", 0), quantity: 0 }).remaining, 0);
  assert.throws(() => applyChange({ ...initial, remaining: 999, total: 999 }, change("restore", 0)), (e) => e.status === 409);
  assert.throws(() => applyChange({ ...initial, remaining: 0 }, change("sale", 0)), (e) => e.status === 409);
});

test("signed sessions reject wrong passwords, tampering and expired cookies", () => {
  process.env.BLACK_QUEEN_PASSWORD = "a-test-password-only";
  process.env.BLACK_QUEEN_SESSION_SECRET = "test-session-secret-with-at-least-32-characters";
  assert.equal(checkPassword("wrong"), false);
  assert.equal(checkPassword("a-test-password-only"), true);
  const token = createSession();
  assert.equal(validSession(token), true);
  assert.equal(validSession(undefined), false);
  assert.equal(validSession(token.slice(0, -1)), false);
  assert.equal(validSession(`1.${token.split(".").slice(1).join(".")}`), false);
  assert.equal(validSession(token.replace(token.split(".")[1], randomUUID())), false);
  delete process.env.BLACK_QUEEN_SESSION_SECRET;
  process.env.KV_REST_API_TOKEN = "test-only-service-token";
  const derivedToken = createSession();
  assert.equal(validSession(derivedToken), true);
  process.env.BLACK_QUEEN_PASSWORD = "changed-test-password";
  assert.equal(validSession(derivedToken), false);
  delete process.env.KV_REST_API_TOKEN;
  process.env.BLACK_QUEEN_PASSWORD = "a-test-password-only";
  process.env.BLACK_QUEEN_SESSION_SECRET = "test-session-secret-with-at-least-32-characters";
});

test("persistent local store deduplicates retries and serializes concurrent sales", async () => {
  const folder = await mkdtemp(join(tmpdir(), "black-queen-test-"));
  process.env.BLACK_QUEEN_LOCAL_FILE = join(folder, "stock.json");
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  try {
    assert.deepEqual(await getStock(), initial);
    const sale = change("sale", 0);
    assert.equal((await changeStock(sale)).remaining, 29);
    assert.equal((await changeStock(sale)).remaining, 29);
    const results = await Promise.allSettled([changeStock(change("sale", 1)), changeStock(change("sale", 1))]);
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    assert.equal((await getStock()).remaining, 28);
    assert.equal((await getStock()).revision, 2);
    assert.equal((await changeStock(sale)).remaining, 28);
    let stock = await getStock();
    while (stock.remaining) stock = await changeStock(change("sale", stock.revision));
    await assert.rejects(changeStock(change("sale", stock.revision)), (e) => e.status === 409);
    assert.equal((await changeStock(change("reset", stock.revision))).remaining, 30);
    for (let i = 0; i < 10; i++) assert.equal(await allowLogin("test"), true);
    assert.equal(await allowLogin("test"), false);
    process.env.VERCEL = "1";
    await assert.rejects(getStock(), /almacenamiento compartido/);
  } finally {
    delete process.env.VERCEL;
    delete process.env.BLACK_QUEEN_LOCAL_FILE;
    await rm(folder, { recursive: true, force: true });
  }
});
