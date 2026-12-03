import type { Metadata } from "next";
import { BlackQueenTV } from "@/components/black-queen/tv";

export const metadata: Metadata = { title: "Black Queen en vivo", robots: { index: false, follow: false }, alternates: { canonical: "/black-queen" } };
export default function BlackQueenPage() { return <BlackQueenTV />; }
