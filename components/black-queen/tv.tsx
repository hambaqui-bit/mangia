"use client";

import { Maximize, Minimize, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStock } from "./use-stock";
import styles from "./black-queen.module.css";

export function BlackQueenTV() {
  const { stock, online, fresh } = useStock();
  const [fullscreen, setFullscreen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [notice, setNotice] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (preference.matches) video.current?.pause(); };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { setNotice("Pantalla completa no disponible en este navegador."); }
  }
  async function toggleVideo() {
    if (!video.current) return;
    if (video.current.paused) {
      try { await video.current.play(); setPlaying(true); } catch { setPlaying(false); }
    } else { video.current.pause(); setPlaying(false); }
  }
  const visible = stock && fresh;
  const soldOut = visible && stock.remaining === 0;
  return <main className={styles.tv}>
    <video ref={video} className={styles.video} autoPlay muted loop playsInline preload="auto" poster="/media/black-queen/poster.jpg" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Black Queen de Mangia">
      <source src="/media/black-queen/black-queen.mp4" type="video/mp4" />
    </video>
    <div className={styles.shade} />
    <header className={styles.tvHeader}>
      <div className={styles.brand}>MANGIA <span>GRILL &amp; CREAM</span></div>
      <div className={styles.tools}>
        <button title={playing ? "Pausar video" : "Reproducir video"} aria-label={playing ? "Pausar video" : "Reproducir video"} onClick={toggleVideo}>{playing ? <Pause /> : <Play />}</button>
        <button title={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} onClick={toggleFullscreen}>{fullscreen ? <Minimize /> : <Maximize />}</button>
      </div>
    </header>
    <section className={styles.tvContent}>
      <p className={styles.edition}>EDICIÓN LIMITADA</p>
      <h1>Black Queen</h1>
      <div className={styles.counter} aria-live="polite" aria-atomic="true">
        <p className={styles.countLabel}>{soldOut ? "POR HOY" : "QUEDAN"}</p>
        <p className={styles.number}>{visible ? String(stock.remaining).padStart(2, "0") : "--"}</p>
        <p className={styles.stockLabel}>{soldOut ? "Agotadas" : visible ? "disponibles" : "Consultando disponibilidad"}</p>
      </div>
      <div className={styles.ticks} aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <span key={i} className={visible && i < Math.ceil(stock.remaining / stock.total * 30) ? styles.available : ""} />)}</div>
      <p className={styles.tvCta}>{soldOut ? "Gracias por elegir Black Queen." : "Pídela a nuestro equipo."}</p>
    </section>
    <footer className={styles.tvFooter}>
      <span>MANGIA · AGUACHICA</span>
      <span className={styles.connection} role="status"><i data-online={online && fresh} />{notice || (online && fresh ? "Actualizado" : fresh ? "Reconectando" : "Disponibilidad por confirmar")}</span>
    </footer>
  </main>;
}
