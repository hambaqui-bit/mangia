import { Footer } from "@/components/layout/footer";
import { RestaurantJsonLd } from "@/components/layout/json-ld";
import { Navbar } from "@/components/layout/navbar";
import { GallerySection } from "@/components/gallery/gallery-section";
import { ExperienceStories } from "@/components/gallery/experience-stories";
import { MenuExperience } from "@/components/menu/menu-experience";
import { CocktailsSection } from "@/components/sections/cocktails";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { IceCreamExperience } from "@/components/sections/ice-cream";
import { ReservationsSection } from "@/components/sections/reservations";
import { Storytelling } from "@/components/sections/storytelling";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conoce Mangia", description: "Conoce la comida, la heladería y los espacios de Mangia Grill & Cream en Aguachica: vegetación, zona a cielo abierto y momentos para compartir.", alternates: { canonical: "/conoce-mangia" } };

export default function HomePage() {
  return (
    <>
      <RestaurantJsonLd />
      <Navbar />
      <main className="overflow-x-clip bg-[#050403] text-white">
        <Hero />
        <ExperienceStories />
        <Storytelling />
        <MenuExperience />
        <CocktailsSection />
        <IceCreamExperience />
        <GallerySection />
        <ReservationsSection />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
