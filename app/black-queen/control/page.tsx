import type { Metadata } from "next";
import { BlackQueenControl } from "@/components/black-queen/control";

export const metadata: Metadata = { title: "Control Black Queen", robots: { index: false, follow: false }, alternates: { canonical: "/black-queen/control" } };
export default function BlackQueenControlPage() { return <BlackQueenControl />; }
