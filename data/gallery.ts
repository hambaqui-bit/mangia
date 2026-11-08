import type { GalleryItem } from "@/types/site";

export const galleryItems: GalleryItem[] = [
  {
    type: "video",
    src: "/videos/video-1.mp4",
    alt: "Video del ambiente de Mangia",
    title: "Un momento en Mangia",
    kicker: "El ambiente",
    span: "wide",
  },
  {
    type: "image",
    src: "/images/gallery/gallery-1.jpg",
    alt: "Espacios de Mangia",
    title: "Conoce el lugar",
    kicker: "Interior",
    span: "tall",
  },
  {
    type: "image",
    src: "/images/gallery/gallery-2.jpg",
    alt: "Momento social en Mangia",
    title: "Mesa social",
    kicker: "Para compartir",
  },
  {
    type: "image",
    src: "/images/gallery/gallery-3.jpg",
    alt: "Comida de Mangia",
    title: "Algo rico para compartir",
    kicker: "Nuestros platos",
  },
  {
    type: "image",
    src: "/images/interior/lounge.jpg",
    alt: "Platos y bebidas de Mangia junto a la vegetación",
    title: "Una mesa llena de antojos",
    kicker: "En Mangia",
    span: "wide",
  },
];
