import type { Metadata } from "next";
import { ActionHeader } from "@/components/layout/action-header";
import { ReservationsSection } from "@/components/sections/reservations";

export const metadata: Metadata = { title: "Solicitar reserva", description: "Planea tu visita a Mangia Grill & Cream en Aguachica. Solicita tu reserva por WhatsApp y espera la confirmación de nuestro equipo.", alternates: { canonical: "/reservas" } };

export default function Page() {
  return <><ActionHeader /><main><ReservationsSection standalone /></main></>;
}
