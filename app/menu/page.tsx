import type { Metadata } from "next";
import { ActionHeader } from "@/components/layout/action-header";
import { DineInMenu } from "@/components/menu/dine-in-menu";

export const metadata: Metadata = { title: "Menú y pedidos", description: "Explora la carta de Mangia en Aguachica: hamburguesas, parrilla, bebidas y heladería, con ingredientes y precios en pesos colombianos.", alternates: { canonical: "/menu" } };

export default function Page() {
  return <><ActionHeader /><main><DineInMenu /></main></>;
}
