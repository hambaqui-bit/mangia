"use client";

import Link from "next/link";
import { Check, ExternalLink, LoaderCircle, LockKeyhole, LogOut, Minus, Plus, RotateCcw, Save, Tv } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useStock } from "./use-stock";
import type { StockChange } from "@/lib/black-queen-store";
import styles from "./black-queen.module.css";

export function BlackQueenControl() {
  const { stock, online, fresh, error: connectionError, accept } = useStock();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [quantity, setQuantity] = useState("");
  const pending = useRef(false);
  const resetDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/black-queen?session=1", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      const data = await response.json();
      setAuthenticated(response.ok && data.authenticated === true);
    }).catch(() => { if (!controller.signal.aborted) setAuthenticated(false); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (confirmReset) resetDialog.current?.showModal();
    else resetDialog.current?.close();
  }, [confirmReset]);
  async function send(body: object) {
    let response: Response;
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 8000);
    try { response = await fetch("/api/black-queen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: controller.signal }); }
    catch { throw new Error("No se pudo confirmar el cambio. Revisa la cantidad antes de repetirlo."); }
    finally { clearTimeout(deadline); }
    const data = await response.json();
    if (data.stock) accept(data.stock);
    if (response.status === 401) setAuthenticated(false);
    if (!response.ok) throw new Error(data.error || "No se guardó el cambio.");
    return data;
  }
  async function login(event: FormEvent) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true; setBusy(true); setError("");
    try { await send({ action: "login", password }); setPassword(""); setAuthenticated(true); }
    catch (error) { setError(error instanceof Error ? error.message : "No se pudo iniciar sesión."); }
    finally { pending.current = false; setBusy(false); }
  }
  async function change(action: StockChange["action"], exactQuantity?: number) {
    if (!stock || pending.current || !online || !fresh) return;
    pending.current = true; setBusy(true); setError(""); setSuccess(""); setConfirmReset(false);
    try {
      await send({ action, revision: stock.revision, operationId: crypto.randomUUID(), quantity: exactQuantity });
      setSuccess(action === "sale" ? "Se restó una unidad" : action === "restore" ? "Se sumó una unidad" : action === "set" ? "Cantidad guardada" : "Contador reiniciado en 30");
      if (action === "set") setQuantity("");
    } catch (error) { setError(error instanceof Error ? error.message : "No se pudo confirmar el cambio. Revisa la cantidad antes de repetirlo."); }
    finally { pending.current = false; setBusy(false); }
  }
  async function logout() {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError("");
    try { await send({ action: "logout" }); setAuthenticated(false); setSuccess(""); }
    catch { setError("No se pudo cerrar sesión. Intenta de nuevo."); }
    finally { pending.current = false; setBusy(false); }
  }
  const disabled = busy || !stock || !online || !fresh;
  return <main className={styles.control}>
    <header className={styles.controlHeader}><Link href="/" className={styles.brand}>MANGIA</Link><Link href="/black-queen" target="_blank" className={styles.tvLink}><Tv size={18} /> Pantalla TV <ExternalLink size={14} /></Link></header>
    <div className={styles.controlBody}>
      <p className={styles.edition}>CONTROL DE DISPONIBILIDAD</p><h1>Black Queen</h1>
      {authenticated === null ? <p className={styles.message}><LoaderCircle className={styles.spinner} /> Comprobando acceso</p> : !authenticated ? <form className={styles.login} onSubmit={login}>
        <label htmlFor="bq-password"><LockKeyhole size={18} /> Contraseña</label>
        <input id="bq-password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className={styles.primary} disabled={busy}>{busy ? <LoaderCircle className={styles.spinner} /> : <LockKeyhole size={20} />} Entrar</button>
      </form> : <>
        <div className={styles.controlCount}><span>DISPONIBLES</span><strong>{stock && fresh ? stock.remaining : "--"}</strong><span>unidades</span></div>
        <p className={styles.connection}><i data-online={online && fresh} />{online && fresh ? "Sincronizado" : "Sin conexión con el contador"}</p>
        <div className={styles.actions}>
          <button className={styles.primary} disabled={disabled || stock?.remaining === 0} onClick={() => change("sale")}>{busy ? <LoaderCircle className={styles.spinner} /> : <Minus />} Restar una unidad</button>
          <button className={styles.secondary} disabled={disabled || stock?.remaining === 999} onClick={() => change("restore")}><Plus /> Sumar una unidad</button>
        </div>
        <form className={styles.exactQuantity} onSubmit={(event) => { event.preventDefault(); const value = Number(quantity); if (quantity !== "" && Number.isInteger(value) && value >= 0 && value <= 999) void change("set", value); }}>
          <label htmlFor="bq-quantity">Cantidad exacta</label>
          <div><input id="bq-quantity" type="number" inputMode="numeric" min="0" max="999" step="1" required placeholder={stock ? String(stock.remaining) : "0"} value={quantity} onChange={(event) => setQuantity(event.target.value)} disabled={busy} /><button className={styles.secondary} disabled={disabled || quantity === ""}><Save size={18} /> Guardar</button></div>
        </form>
        <div className={styles.secondaryActions}><button disabled={disabled} onClick={() => setConfirmReset(true)}><RotateCcw size={18} /> Volver a 30</button><button disabled={busy} onClick={logout}><LogOut size={18} /> Salir</button></div>
        {stock?.updatedAt && <p className={styles.timestamp}>Último cambio: {new Date(stock.updatedAt).toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>}
      </>}
      <div className={styles.feedback} aria-live="polite">{error ? <p role="alert">{error}</p> : authenticated && connectionError ? <p role="alert">{connectionError}</p> : success ? <p className={styles.success}><Check size={18} />{success}</p> : null}</div>
    </div>
    <dialog ref={resetDialog} className={styles.dialog} onCancel={() => setConfirmReset(false)} onClose={() => setConfirmReset(false)}>
      <h2>¿Reiniciar en 30?</h2><p>La cantidad volverá a 30 en todos los televisores.</p>
      <div><button autoFocus className={styles.secondary} onClick={() => setConfirmReset(false)}>Cancelar</button><button className={styles.primary} disabled={disabled} onClick={() => change("reset")}><RotateCcw size={18} /> Reiniciar</button></div>
    </dialog>
  </main>;
}
