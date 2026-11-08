import type { Metadata } from "next";
import { ActionHeader } from "@/components/layout/action-header";
import { MenuExperience } from "@/components/menu/menu-experience";

export const metadata: Metadata = { title: "Pedido para grupos", description: "Organiza el pedido de tu grupo en Mangia Grill & Cream y comparte tu selección con el equipo por WhatsApp.", alternates: { canonical: "/grupos" } };

export default function Page() {
  return <><ActionHeader /><main><MenuExperience standalone purpose="group" /></main></>;
}

