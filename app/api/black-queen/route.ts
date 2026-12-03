import { NextRequest, NextResponse } from "next/server";
import { allowLogin, changeStock, checkPassword, createSession, getStock, sessionCookie, StockError, validSession } from "@/lib/black-queen-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex" };

function failure(error: unknown) {
  if (error instanceof StockError) return NextResponse.json({ error: error.message, stock: error.stock }, { status: error.status, headers });
  return NextResponse.json({ error: "No se pudo conectar con el contador. Intenta de nuevo." }, { status: 503, headers });
}

export async function GET(request: NextRequest) {
  try {
    if (request.nextUrl.searchParams.get("session") === "1") return NextResponse.json({ authenticated: validSession(request.cookies.get(sessionCookie)?.value) }, { headers });
    return NextResponse.json({ stock: await getStock() }, { headers });
  } catch (error) { return failure(error); }
}

export async function POST(request: NextRequest) {
  try {
    // Next normalizes loopback hostnames; use the actual incoming host for CSRF checks.
    const origin = new URL(`${request.nextUrl.protocol}//${request.headers.get("host")}`).origin;
    if (request.headers.get("origin") !== origin || !request.headers.get("content-type")?.startsWith("application/json")) throw new StockError("Solicitud no permitida.", 403);
    const text = await request.text();
    if (text.length > 2048) throw new StockError("Solicitud demasiado grande.", 413);
    let body;
    try { body = JSON.parse(text); } catch { throw new StockError("Solicitud no válida.", 400); }
    if (!body || typeof body !== "object") throw new StockError("Solicitud no válida.", 400);
    if (body.action === "login") {
      const address = process.env.VERCEL ? (request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown") : "local";
      if (!await allowLogin(address)) throw new StockError("Demasiados intentos. Espera 15 minutos.", 429);
      if (typeof body.password !== "string" || !checkPassword(body.password)) throw new StockError("Contraseña incorrecta.", 401);
      const response = NextResponse.json({ authenticated: true }, { headers });
      response.cookies.set(sessionCookie, createSession(), { httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "strict", maxAge: 43200, path: "/api/black-queen" });
      return response;
    }
    if (!validSession(request.cookies.get(sessionCookie)?.value)) throw new StockError("Inicia sesión para cambiar la cantidad.", 401);
    if (body.action === "logout") {
      const response = NextResponse.json({ authenticated: false }, { headers });
      response.cookies.set(sessionCookie, "", { maxAge: 0, path: "/api/black-queen" });
      return response;
    }
    return NextResponse.json({ stock: await changeStock(body) }, { headers });
  } catch (error) { return failure(error); }
}
