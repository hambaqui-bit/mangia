import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export type Stock = { remaining: number; total: number; revision: number; updatedAt: string | null };
export type StockChange = { action: "sale" | "restore" | "reset" | "set"; revision: number; operationId: string; quantity?: number };
export class StockError extends Error {
  status: number;
  stock?: Stock;
  constructor(message: string, status = 503, stock?: Stock) { super(message); this.status = status; this.stock = stock; }
}
const initial: Stock = { remaining: 30, total: 30, revision: 0, updatedAt: null };
const key = "mangia:black-queen:v1";
const sessionAge = 12 * 60 * 60;
export const sessionCookie = "mangia_black_queen";

export function validateStock(value: unknown): Stock {
  const s = value as Stock;
  if (!s || !Number.isInteger(s.remaining) || s.remaining < 0 || s.remaining > 999 || !Number.isInteger(s.total) || s.total < 30 || s.total > 999 || s.remaining > s.total || !Number.isSafeInteger(s.revision) || s.revision < 0 || (s.updatedAt !== null && (typeof s.updatedAt !== "string" || !Number.isFinite(Date.parse(s.updatedAt))))) {
    throw new StockError("No se pudo verificar la disponibilidad.");
  }
  return s;
}

export function validateChange(value: unknown): StockChange {
  const c = value as StockChange;
  if (!c || !["sale", "restore", "reset", "set"].includes(c.action) || !Number.isSafeInteger(c.revision) || c.revision < 0 || typeof c.operationId !== "string" || !/^[a-f0-9-]{36}$/.test(c.operationId) || (c.action === "set" && (!Number.isInteger(c.quantity) || c.quantity! < 0 || c.quantity! > 999))) {
    throw new StockError("Cambio no válido.", 400);
  }
  return c;
}

export function applyChange(stock: Stock, change: StockChange): Stock {
  validateStock(stock);
  validateChange(change);
  if (change.revision !== stock.revision) throw new StockError("La cantidad cambió desde otro dispositivo. Revisa el contador y vuelve a intentarlo.", 409, stock);
  const remaining = change.action === "reset" ? 30 : change.action === "set" ? change.quantity! : stock.remaining + (change.action === "sale" ? -1 : 1);
  if (remaining < 0 || remaining > 999) throw new StockError("La cantidad debe estar entre 0 y 999.", 409, stock);
  return { ...stock, remaining, total: change.action === "reset" ? 30 : Math.max(stock.total, remaining), revision: stock.revision + 1, updatedAt: new Date().toISOString() };
}

function credentials() {
  const password = process.env.BLACK_QUEEN_PASSWORD;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const secret = process.env.BLACK_QUEEN_SESSION_SECRET || (redisToken && password ? createHmac("sha256", redisToken).update(`mangia:black-queen:sessions:v1:${password}`).digest("hex") : undefined);
  if (!password || password.length < 12 || !secret || secret.length < 32) throw new StockError("El control todavía no está configurado.");
  return { password, secret };
}

export function checkPassword(password: string) {
  const expected = credentials().password;
  return timingSafeEqual(createHash("sha256").update(password).digest(), createHash("sha256").update(expected).digest());
}

export function createSession() {
  const payload = `${Math.floor(Date.now() / 1000) + sessionAge}.${randomUUID()}`;
  return `${payload}.${createHmac("sha256", credentials().secret).update(payload).digest("hex")}`;
}

export function validSession(token: string | undefined) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) || !/^[a-f0-9-]{36}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  const expires = Number(parts[0]);
  const now = Math.floor(Date.now() / 1000);
  if (expires <= now || expires > now + sessionAge) return false;
  const signature = createHmac("sha256", credentials().secret).update(`${parts[0]}.${parts[1]}`).digest("hex");
  return timingSafeEqual(Buffer.from(parts[2], "hex"), Buffer.from(signature, "hex"));
}

async function redis(command: (string | number)[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token || new URL(url).protocol !== "https:") throw new StockError("Falta conectar el almacenamiento compartido.");
  const response = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(command), cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new StockError("No hay conexión con el contador.");
  const body = await response.json();
  if (body.error) throw new StockError("No se pudo actualizar el contador.");
  return body.result;
}

// This file-backed adapter is only for local previews, never for serverless production.
type LocalData = { stock: Stock; seen: Record<string, number>; limits: Record<string, { count: number; until: number }> };
async function local<T>(operation: (data: LocalData) => T): Promise<T> {
  if (process.env.VERCEL || process.env.NODE_ENV === "production") throw new StockError("Falta conectar el almacenamiento compartido.");
  const file = process.env.BLACK_QUEEN_LOCAL_FILE || join(tmpdir(), "mangia-black-queen-preview.json");
  await mkdir(dirname(file), { recursive: true });
  const lock = `${file}.lock`;
  const deadline = Date.now() + 3000;
  while (true) {
    try { await mkdir(lock); break; }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST" || Date.now() > deadline) throw new StockError("El contador está ocupado. Intenta de nuevo.");
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }
  try {
    let data: LocalData;
    try { data = JSON.parse(await readFile(file, "utf8")); validateStock(data.stock); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      data = { stock: { ...initial }, seen: {}, limits: {} };
    }
    const now = Date.now();
    data.seen = Object.fromEntries(Object.entries(data.seen).filter(([, expires]) => expires > now));
    data.limits = Object.fromEntries(Object.entries(data.limits).filter(([, limit]) => limit.until > now));
    const result = operation(data);
    const temporary = `${file}.${randomUUID()}.tmp`;
    await writeFile(temporary, JSON.stringify(data), { mode: 0o600 });
    await rename(temporary, file);
    return result;
  } finally { await rm(lock, { recursive: true, force: true }); }
}

function shared() { return Boolean(process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_URL || process.env.KV_REST_API_TOKEN); }

export async function getStock(): Promise<Stock> {
  if (!shared()) return local((data) => data.stock);
  const result = await redis(["EVAL", "redis.call('SET', KEYS[1], ARGV[1], 'NX'); return redis.call('GET', KEYS[1])", 1, key, JSON.stringify(initial)]);
  return validateStock(JSON.parse(result));
}

export async function changeStock(input: StockChange): Promise<Stock> {
  const change = validateChange(input);
  if (!shared()) return local((data) => {
    if (data.seen[change.operationId]) return data.stock;
    data.stock = applyChange(data.stock, change);
    data.seen[change.operationId] = Date.now() + 86400000;
    return data.stock;
  });
  // Compare-and-set and deduplication must happen atomically across all Vercel instances.
  const script = `
    local raw = redis.call('GET', KEYS[1]) or ARGV[1]
    local stock = cjson.decode(raw)
    if redis.call('EXISTS', KEYS[2]) == 1 then return cjson.encode({state=stock}) end
    if stock.revision ~= tonumber(ARGV[2]) then return cjson.encode({conflict=true,state=stock}) end
    local remaining = stock.remaining
    if ARGV[3] == 'reset' then remaining = 30
    elseif ARGV[3] == 'set' then remaining = tonumber(ARGV[5])
    elseif ARGV[3] == 'sale' then remaining = remaining - 1
    else remaining = remaining + 1 end
    if remaining < 0 or remaining > 999 then return cjson.encode({conflict=true,state=stock}) end
    stock.remaining = remaining
    if ARGV[3] == 'reset' then stock.total = 30 else stock.total = math.max(stock.total, remaining) end
    stock.revision = stock.revision + 1
    stock.updatedAt = ARGV[4]
    redis.call('SET', KEYS[1], cjson.encode(stock))
    redis.call('SET', KEYS[2], '1', 'EX', 86400)
    return cjson.encode({state=stock})`;
  const result = JSON.parse(await redis(["EVAL", script, 2, key, `${key}:op:${change.operationId}`, JSON.stringify(initial), change.revision, change.action, new Date().toISOString(), change.quantity ?? 0]));
  const stock = validateStock(result.state);
  if (result.conflict) throw new StockError("La cantidad cambió. Revisa el contador y vuelve a intentarlo.", 409, stock);
  return stock;
}

export async function allowLogin(address: string) {
  const id = createHash("sha256").update(address).digest("hex");
  if (!shared()) return local((data) => {
    const current = data.limits[id] || { count: 0, until: Date.now() + 900000 };
    current.count += 1;
    data.limits[id] = current;
    return current.count <= 10;
  });
  const count = await redis(["EVAL", "local n=redis.call('INCR', KEYS[1]); if n==1 then redis.call('EXPIRE', KEYS[1],900) end; return n", 1, `${key}:login:${id}`]);
  return Number(count) <= 10;
}
