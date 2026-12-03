"use client";

import { Maximize, Minimize, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useStock } from "./use-stock";
import styles from "./black-queen.module.css";

export function BlackQueenTV() {
  const { stock, fresh } = useStock();
  const [fullscreen, setFullscreen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [notice, setNotice] = useState("");
  const [controlsVisible, setControlsVisible] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const update = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  useEffect(() => {
    let timer = setTimeout(() => setControlsVisible(false), 3500);
    const wake = () => {
      setControlsVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setControlsVisible(false), 3500);
    };
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("pointerdown", wake, { passive: true });
    window.addEventListener("keydown", wake);
    return () => { clearTimeout(timer); window.removeEventListener("pointermove", wake); window.removeEventListener("pointerdown", wake); window.removeEventListener("keydown", wake); };
  }, []);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (preference.matches) video.current?.pause(); };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  async function toggleFullscreen(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    const pointer = event.detail > 0;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { setNotice("Pantalla completa no disponible en este navegador."); }
    if (pointer) button.blur();
  }
  async function toggleVideo(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    const pointer = event.detail > 0;
    if (!video.current) return;
    if (video.current.paused) {
      try { await video.current.play(); setPlaying(true); } catch { setPlaying(false); }
    } else { video.current.pause(); setPlaying(false); }
    if (pointer) button.blur();
  }
  const visible = stock && fresh;
  return <main className={styles.tv}>
    <video ref={video} className={styles.video} autoPlay muted loop playsInline preload="auto" poster="/media/black-queen/poster-tv.jpg" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Black Queen de Mangia">
      <source src="/media/black-queen/black-queen-tv.mp4" type="video/mp4" media="(min-aspect-ratio: 1/1)" />
      <source src="/media/black-queen/black-queen-vertical-v2.mp4" type="video/mp4" />
    </video>
    <div className={styles.shade} />
      <div className={`${styles.tools} ${controlsVisible ? "" : styles.toolsIdle}`}>
        <button title={playing ? "Pausar video" : "Reproducir video"} aria-label={playing ? "Pausar video" : "Reproducir video"} onClick={toggleVideo}>{playing ? <Pause /> : <Play />}</button>
        <button title={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} aria-label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"} onClick={toggleFullscreen}>{fullscreen ? <Minimize /> : <Maximize />}</button>
      </div>
    <section className={styles.tvContent}>
      <h1>BLACK QUEEN</h1>
      <div className={styles.counter} role="status" aria-live="polite" aria-atomic="true" aria-label={visible ? `${stock.remaining} Black Queen disponibles` : "Disponibilidad por confirmar"}>
        <p className={styles.number} aria-hidden="true">{visible ? String(stock.remaining).padStart(2, "0") : "--"}</p>
        <p className={styles.stockCaption} aria-hidden="true">{visible ? "disponibles" : ""}</p>
      </div>
    </section>
    {notice && <p className={styles.tvNotice} role="alert">{notice}</p>}
  </main>;
}
