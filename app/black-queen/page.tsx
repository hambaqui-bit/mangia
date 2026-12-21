import type { Metadata } from "next";
import screen from "@/components/black-queen/black-queen.module.css";
import styles from "./page.module.css";

const videoUrl = "/media/navidad/mangia-navidad-reel-7e3ad5627fc3.mp4";

export const metadata: Metadata = {
  title: "Navidad en Mangia | TV",
  robots: { index: false, follow: false },
  alternates: { canonical: "/black-queen" },
};

export default function NavidadTVPage() {
  return (
    <main className={screen.tv} aria-label="Navidad en Mangia">
      <video
        className={`${screen.video} ${styles.video}`}
        aria-label="Navidad en Mangia Grill & Cream"
        autoPlay
        muted
        loop
        playsInline
        controls
        preload="auto"
        poster="/media/navidad/portada.jpg"
      >
        <source src={videoUrl} type="video/mp4" />
        <a href={videoUrl}>Abrir el video de Navidad en Mangia</a>
      </video>
    </main>
  );
}
