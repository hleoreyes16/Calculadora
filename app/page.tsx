import Image from "next/image";
import Cotizador from "@/components/Cotizador";
import { WHATSAPP_PHONE } from "@/lib/pricing";

const saludo = encodeURIComponent(
  "Hola NEXT Studio, quiero información de sus servicios.",
);
const contactoHref = WHATSAPP_PHONE
  ? `https://wa.me/${WHATSAPP_PHONE}?text=${saludo}`
  : `https://api.whatsapp.com/send?text=${saludo}`;

export default function Home() {
  return (
    <>
      <div className="wrap">
        <header className="nav">
          <a className="nav__logo" href="/" aria-label="NEXT Studio — inicio">
            <Image
              src="/logo-next-studio.png"
              alt="NEXT Studio"
              width={106}
              height={48}
              priority
            />
          </a>
          <a
            className="nav__contact"
            href={contactoHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Contactar →
          </a>
        </header>
      </div>

      <main className="wrap">
        <section className="intro">
          <h1>Cotiza tu contenido.</h1>
          <p>
            Siete paquetes y ocho servicios individuales. Elige un paquete o
            arma el tuyo, y envíanos la cotización — precios en pesos
            mexicanos.
          </p>
        </section>
        <Cotizador />
      </main>

      <footer className="foot">
        <div className="wrap">
          <p>
            NEXT Studio · Cotizador de servicios creativos · Precios en MXN ·
            © 2026
          </p>
        </div>
      </footer>
    </>
  );
}
