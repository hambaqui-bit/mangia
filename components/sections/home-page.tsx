import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, MapPin, MessageCircle, Menu } from "lucide-react";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { LegacyLinks } from "@/components/layout/legacy-links";
import { RestaurantJsonLd } from "@/components/layout/json-ld";
import { menuCategories } from "@/data/menu";
import { siteConfig, whatsappUrl } from "@/data/site";

const highlights = [
  { category: "hamburguesas", name: "Doble Carne", href: "/menu#carta-hamburguesas", label: "De la parrilla" },
  { category: "entradas", name: "Ceviche de Chicharrón", href: "/menu#carta-entradas", label: "Para empezar" },
  { category: "banana-split", name: "Banana Split", href: "/menu#carta-desserts", label: "El final dulce" },
].map((choice) => ({ ...choice, item: menuCategories.find((category) => category.id === choice.category)?.items.find((item) => item.name === choice.name) })).filter((choice) => choice.item);

export function MangiaHome() {
  return (
    <div className="mangia-home">
      <RestaurantJsonLd /><LegacyLinks />
      <a href="#contenido" className="mangia-skip">Saltar al contenido</a>
      <header className="home-header">
        <Link href="/" aria-label="Mangia Grill & Cream, inicio" className="home-brand">MANGIA<span>GRILL & CREAM</span></Link>
        <nav aria-label="Navegación principal" className="home-nav"><Link href="/menu">El menú</Link><a href="#el-lugar">El lugar</a><a href="#visitanos">Visítanos</a><Link href="/reservas">Reservas</Link></nav>
        <a className="home-button home-button-small" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" /><span>WhatsApp</span></a>
        <details className="home-mobile-menu"><summary aria-label="Menú de navegación"><Menu size={23} aria-hidden="true" /></summary><nav aria-label="Navegación móvil"><Link href="/menu">Ver el menú</Link><Link href="/conoce-mangia">Conoce el lugar</Link><Link href="/reservas">Solicitar reserva</Link><Link href="/domicilios">Pedir a domicilio</Link></nav></details>
      </header>
      <main id="contenido">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="home-eyebrow"><span className="home-dot" /> RESTOBAR · HELADERÍA · AGUACHICA</p>
            <h1 id="home-title">Buen fuego.<br />Algo dulce.<br /><em>Un gran plan.</em></h1>
            <p className="home-intro">Hamburguesas, parrilla, cocteles y helados. En Mangia, el antojo es la excusa para compartir un buen rato.</p>
            <div className="home-actions"><Link className="home-button" href="/menu">Ver el menú <ArrowUpRight size={20} aria-hidden="true" /></Link><a className="home-text-link" href={whatsappUrl} target="_blank" rel="noreferrer">Hablemos por WhatsApp <ArrowRight size={18} aria-hidden="true" /></a></div>
            <a className="home-address" href={siteConfig.mapsUrl} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden="true" />{siteConfig.address}</a>
          </div>
          <div className="home-hero-image"><Image src="/images/burgers/doble-carne.jpg" alt="Hamburguesa Doble Carne de Mangia con queso, tocineta y papas a la francesa" fill preload sizes="(max-width: 760px) 100vw, 50vw" className="object-cover" /><div className="home-image-caption"><span>EL ANTOJO EMPIEZA AQUÍ</span><Link href="/menu#carta-hamburguesas">Nuestras hamburguesas <ArrowUpRight size={20} aria-hidden="true" /></Link></div></div>
        </section>
        <div className="home-quick-links" aria-label="Explora nuestra carta"><Link href="/menu#carta-carnes">Parrilla <ArrowUpRight size={18} aria-hidden="true" /></Link><Link href="/menu#carta-hamburguesas">Hamburguesas <ArrowUpRight size={18} aria-hidden="true" /></Link><Link href="/menu#carta-cocktails">Cocteles <ArrowUpRight size={18} aria-hidden="true" /></Link><Link href="/menu#carta-cones">Helados y postres <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
        <section className="home-section" aria-labelledby="antojos-title">
          <div className="home-section-heading"><div><p className="home-eyebrow">AQUÍ HAY PARA ELEGIR</p><h2 id="antojos-title">¿Qué se te antoja hoy?</h2></div><Link className="home-text-link" href="/menu">Toda la carta <ArrowRight size={18} aria-hidden="true" /></Link></div>
          <div className="home-products">{highlights.map(({ item, href, label }) => item && <article key={item.name} className="home-product"><Link href={href} className="home-product-photo"><Image src={item.image!} alt={item.name} fill sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 45vw, 30vw" className="object-cover" /><span>{label}</span></Link><div className="home-product-name"><h3><Link href={href}>{item.name}</Link></h3><p>{item.price}</p></div><p className="home-product-description">{item.description}</p><Link className="home-text-link" href={href}>Ver en la carta <ArrowRight size={17} aria-hidden="true" /></Link></article>)}</div>
          <p className="home-price-note">Precios en pesos colombianos. Consulta los ingredientes y la carta completa antes de elegir.</p>
        </section>
        <section id="el-lugar" className="home-place" aria-labelledby="place-title"><div className="home-place-photo"><Image src="/images/hero/hero-main.jpg" alt="Entrada de Mangia Grill & Cream con vegetación e iluminación cálida" fill sizes="(max-width: 760px) 100vw, 50vw" className="object-cover" /></div><div className="home-place-copy"><p className="home-eyebrow">LA EXPERIENCIA MANGIA</p><h2 id="place-title">Ven por el antojo.<br /><em>Quédate por el momento.</em></h2><p>Una mesa entre vegetación, una zona a cielo abierto y algo rico para compartir. Somos restaurante, restobar y heladería: tú eliges cómo disfrutar Mangia.</p><p>De la primera entrada al último bocado de helado, hay más de una razón para venir.</p><Link className="home-button home-button-light" href="/conoce-mangia">Conoce Mangia <ArrowUpRight size={20} aria-hidden="true" /></Link></div></section>
        <section className="home-section home-cream" aria-labelledby="cream-title"><div><p className="home-eyebrow">SIEMPRE HAY ESPACIO PARA ALGO DULCE</p><h2 id="cream-title">El plan también<br />puede ser <em>un helado.</em></h2><p>Conos, banana split, brownies con helado y malteadas. Explora nuestros sabores y elige tu final favorito.</p><Link className="home-button" href="/menu#carta-cones">Explorar heladería <ArrowUpRight size={20} aria-hidden="true" /></Link></div><Link href="/menu#carta-brownies-con-helado" className="home-cream-photo" aria-label="Ver brownie con helado en la carta"><Image src="/images/Heladeria/brownie.jpg" alt="Brownie de Mangia acompañado de helado y salsa de chocolate" fill sizes="(max-width: 760px) 100vw, 45vw" className="object-cover" /></Link></section>
        <section id="visitanos" className="home-visit" aria-labelledby="visit-title"><div><p className="home-eyebrow">NOS VEMOS EN MANGIA</p><h2 id="visit-title">Tu próximo plan,<br />en Aguachica.</h2><p><MapPin size={20} aria-hidden="true" />{siteConfig.address}</p><p><Clock3 size={20} aria-hidden="true" />{siteConfig.hours}</p><div className="home-actions"><a href={siteConfig.mapsUrl} target="_blank" rel="noreferrer" className="home-button">Cómo llegar <ArrowUpRight size={20} aria-hidden="true" /></a><Link href="/reservas" className="home-text-link">Solicitar una reserva <ArrowRight size={18} aria-hidden="true" /></Link></div><p className="home-visit-note">Las reservas están sujetas a confirmación de nuestro equipo por WhatsApp.</p></div><div className="home-contact"><h3>¿Lo disfrutamos en casa?</h3><p>Arma tu pedido y consulta la cobertura, el envío y la disponibilidad con nuestro equipo.</p><Link className="home-text-link" href="/domicilios">Ver menú a domicilio <ArrowRight size={18} aria-hidden="true" /></Link><hr /><h3>¿Tienes alguna pregunta?</h3><a className="home-text-link" href={whatsappUrl} target="_blank" rel="noreferrer">Escríbenos por WhatsApp <ArrowUpRight size={18} aria-hidden="true" /></a><a href={`tel:+${siteConfig.whatsappNumber}`} className="home-contact-phone">{siteConfig.phone}</a></div></section>
      </main>
      <footer className="home-footer"><Link href="/" className="home-brand">MANGIA<span>GRILL & CREAM</span></Link><p>Parrilla, helados y buenos momentos.</p><a href={siteConfig.instagram} target="_blank" rel="noreferrer"><InstagramIcon className="h-5 w-5" />Síguenos en Instagram <ArrowUpRight size={17} aria-hidden="true" /></a><small>© {new Date().getFullYear()} {siteConfig.name}</small></footer>
      <nav className="home-mobile-actions" aria-label="Accesos rápidos"><Link href="/menu">Ver menú <ArrowRight size={17} aria-hidden="true" /></Link><a href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />WhatsApp</a></nav>
    </div>
  );
}
