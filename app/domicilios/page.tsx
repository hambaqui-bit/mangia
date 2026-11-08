import type { Metadata } from "next";
import { ActionHeader } from "@/components/layout/action-header";
import { MenuExperience } from "@/components/menu/menu-experience";

export const metadata: Metadata = { title: "Pedir a domicilio", description: "Arma tu pedido de Mangia en Aguachica y consulta cobertura, disponibilidad y valor de envío con nuestro equipo por WhatsApp.", alternates: { canonical: "/domicilios" } };

export default function Page() {
  return <><ActionHeader /><main><MenuExperience standalone purpose="delivery" /></main></>;
}

