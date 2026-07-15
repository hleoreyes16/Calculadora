"use client";

import { useEffect, useRef, useState } from "react";
import {
  ID_SESION_VIDEO,
  IDS_REELS_CON_SESION,
  PAQUETES,
  SERVICIOS,
  WHATSAPP_PHONE,
  estadoSesionVideo,
  formatoMXN,
  type Categoria,
} from "@/lib/pricing";

const fmt = (n: number) => formatoMXN.format(n);

type Modo = "paquetes" | "personalizado";

const CATEGORIAS: { id: Categoria; titulo: string; nota: string }[] = [
  {
    id: "Mensual",
    titulo: "Planes mensuales",
    nota: "Contenido continuo para tu marca, mes a mes.",
  },
  {
    id: "Solo creativo",
    titulo: "Solo creativo",
    nota: "Sesiones y piezas por proyecto, sin plan mensual.",
  },
];

/* Cuenta el total hacia su nuevo valor (350 ms); con reduced-motion salta directo. */
function useTotalAnimado(valor: number) {
  const [mostrado, setMostrado] = useState(valor);
  const previo = useRef(valor);

  useEffect(() => {
    const desde = previo.current;
    previo.current = valor;
    if (desde === valor) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMostrado(valor);
      return;
    }

    const inicio = performance.now();
    const duracion = 350;
    let raf = 0;
    const paso = (t: number) => {
      const p = Math.min(1, (t - inicio) / duracion);
      const suavizado = 1 - Math.pow(1 - p, 3);
      setMostrado(Math.round(desde + (valor - desde) * suavizado));
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [valor]);

  return mostrado;
}

export default function Cotizador() {
  const [modo, setModo] = useState<Modo>("paquetes");
  const [paqueteId, setPaqueteId] = useState<string | null>(null);
  const [cantidades, setCantidades] = useState<Record<string, number>>({});
  const [copiado, setCopiado] = useState(false);

  const paquete = PAQUETES.find((p) => p.id === paqueteId) ?? null;

  const reels = IDS_REELS_CON_SESION.reduce(
    (suma, id) => suma + (cantidades[id] ?? 0),
    0,
  );
  const sesion = estadoSesionVideo(reels);

  // Cantidad efectiva: la sesión de video obedece la regla, el resto es manual.
  const qtyDe = (id: string) => {
    if (id !== ID_SESION_VIDEO) return cantidades[id] ?? 0;
    if (sesion === "manual") return cantidades[id] ?? 0;
    return sesion === "obligatoria" ? 1 : 0;
  };

  const lineas = SERVICIOS.filter((s) => qtyDe(s.id) > 0);
  const totalPersonalizado = lineas.reduce(
    (suma, s) => suma + s.precio * qtyDe(s.id),
    0,
  );

  const total = modo === "paquetes" ? (paquete?.precio ?? 0) : totalPersonalizado;
  const ahorro = modo === "paquetes" ? (paquete?.ahorro ?? 0) : 0;
  const totalAnimado = useTotalAnimado(total);

  const cambiar = (id: string, delta: number) =>
    setCantidades((c) => ({
      ...c,
      [id]: Math.max(0, Math.min(99, (c[id] ?? 0) + delta)),
    }));

  const texto =
    modo === "paquetes" && paquete
      ? `Hola NEXT Studio, me interesa el paquete «${paquete.nombre}» (${
          paquete.categoria === "Mensual" ? "plan mensual" : "solo creativo"
        }).\nIncluye: ${paquete.incluye.join(", ")}.\nTotal: ${fmt(paquete.precio)} MXN${
          paquete.ahorro > 0
            ? ` — ahorro de ${fmt(paquete.ahorro)} vs. servicios sueltos`
            : ""
        }.`
      : `Hola NEXT Studio, me interesa esta cotización a la medida:\n${[
          ...lineas.map(
            (s) => `· ${qtyDe(s.id)} × ${s.nombre} — ${fmt(s.precio * qtyDe(s.id))}`,
          ),
          ...(sesion === "incluida" ? ["· Sesión de video — incluida"] : []),
        ].join("\n")}\nTotal: ${fmt(totalPersonalizado)} MXN.`;

  const waHref = `${
    WHATSAPP_PHONE
      ? `https://wa.me/${WHATSAPP_PHONE}`
      : "https://api.whatsapp.com/send"
  }?text=${encodeURIComponent(texto)}`;

  async function copiar() {
    // Fallback para navegadores sin Clipboard API o con el permiso colgado.
    const porTextarea = () => {
      const area = document.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    };
    const limite = new Promise((_, rechazar) =>
      setTimeout(() => rechazar(new Error("timeout")), 800),
    );
    try {
      await Promise.race([navigator.clipboard.writeText(texto), limite]);
    } catch {
      porTextarea();
    }
    setCopiado(true);
  }

  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 2500);
    return () => clearTimeout(t);
  }, [copiado]);

  function flechas(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const siguiente: Modo = modo === "paquetes" ? "personalizado" : "paquetes";
    setModo(siguiente);
    document
      .getElementById(`tab-${siguiente}`)
      ?.focus({ preventScroll: true });
  }

  const resumenLabel =
    modo === "paquetes" && paquete
      ? `Paquete ${paquete.nombre}${
          paquete.categoria === "Mensual" ? " · mensual" : ""
        }`
      : `${lineas.length} servicio${lineas.length === 1 ? "" : "s"} · a tu medida`;

  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Modo de cotización">
        <button
          type="button"
          role="tab"
          id="tab-paquetes"
          className="tab"
          aria-selected={modo === "paquetes"}
          aria-controls="panel-paquetes"
          tabIndex={modo === "paquetes" ? 0 : -1}
          onClick={() => setModo("paquetes")}
          onKeyDown={flechas}
        >
          Paquetes
        </button>
        <button
          type="button"
          role="tab"
          id="tab-personalizado"
          className="tab"
          aria-selected={modo === "personalizado"}
          aria-controls="panel-personalizado"
          tabIndex={modo === "personalizado" ? 0 : -1}
          onClick={() => setModo("personalizado")}
          onKeyDown={flechas}
        >
          Arma tu paquete
        </button>
      </div>

      {modo === "paquetes" ? (
        <div
          key="paquetes"
          className="panel"
          role="tabpanel"
          id="panel-paquetes"
          aria-labelledby="tab-paquetes"
        >
          {CATEGORIAS.map((cat, i) => (
            <section key={cat.id}>
              <header className={`cat-head${i > 0 ? " cat-head--segunda" : ""}`}>
                <h2>{cat.titulo}</h2>
                <p>{cat.nota}</p>
              </header>
              <div className="grid-paquetes">
                {PAQUETES.filter((p) => p.categoria === cat.id).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="paquete"
                    aria-pressed={paqueteId === p.id}
                    onClick={() =>
                      setPaqueteId((id) => (id === p.id ? null : p.id))
                    }
                  >
                    <h3 className="paquete__nombre">{p.nombre}</h3>
                    <p className="paquete__precio">
                      {fmt(p.precio)}
                      {p.categoria === "Mensual" && (
                        <span className="paquete__unidad"> /mes</span>
                      )}
                    </p>
                    {p.ahorro > 0 && (
                      <p className="paquete__comparativa">
                        <s className="paquete__antes">
                          {fmt(p.precioIndividual)}
                        </s>
                        <span className="paquete__ahorro">
                          Ahorra {fmt(p.ahorro)}
                        </span>
                      </p>
                    )}
                    <ul className="paquete__incluye">
                      {p.incluye.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <span className="paquete__cta">
                      {paqueteId === p.id ? "Seleccionado ✓" : "Elegir →"}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div
          key="personalizado"
          className="panel"
          role="tabpanel"
          id="panel-personalizado"
          aria-labelledby="tab-personalizado"
        >
          <header className="cat-head">
            <h2>Servicios individuales</h2>
            <p>
              Ajusta las cantidades; el total se calcula al momento. Con menos
              de 4 reels, la sesión de video se agrega en automático; con 4 o
              más va incluida sin costo.
            </p>
          </header>
          <div>
            {SERVICIOS.map((s) => {
              const esSesionVideo = s.id === ID_SESION_VIDEO;
              const bloqueada = esSesionVideo && sesion !== "manual";
              const qty = qtyDe(s.id);
              return (
                <div
                  key={s.id}
                  className={`servicio${qty > 0 ? " servicio--activo" : ""}`}
                >
                  <div className="servicio__info">
                    <p className="servicio__nombre">
                      {s.nombre}
                      {esSesionVideo && sesion === "obligatoria" && (
                        <span className="servicio__regla">
                          Obligatoria con menos de 4 reels
                        </span>
                      )}
                      {esSesionVideo && sesion === "incluida" && (
                        <span className="servicio__regla servicio__regla--incluida">
                          Incluida con 4 reels o más
                        </span>
                      )}
                    </p>
                    <p className="servicio__detalle">
                      {[s.detalle, `${fmt(s.precio)} c/u`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <div className="servicio__controles">
                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => cambiar(s.id, -1)}
                        disabled={bloqueada || qty === 0}
                        aria-label={`Quitar ${s.nombre}`}
                      >
                        −
                      </button>
                      <span aria-live="polite">{qty}</span>
                      <button
                        type="button"
                        onClick={() => cambiar(s.id, 1)}
                        disabled={bloqueada}
                        aria-label={`Agregar ${s.nombre}`}
                      >
                        +
                      </button>
                    </div>
                    <span
                      className={`servicio__subtotal${
                        esSesionVideo && sesion === "incluida"
                          ? " servicio__subtotal--incluida"
                          : ""
                      }`}
                    >
                      {esSesionVideo && sesion === "incluida"
                        ? "Incluida"
                        : qty > 0
                          ? fmt(s.precio * qty)
                          : "—"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {total > 0 && (
        <aside className="resumen" aria-label="Resumen de cotización">
          <div className="resumen__inner">
            <div>
              <p className="resumen__label">{resumenLabel}</p>
              <p className="resumen__total" aria-live="polite">
                {fmt(totalAnimado)} <span className="resumen__mxn">MXN</span>
                {ahorro > 0 && (
                  <span className="resumen__ahorro">
                    ahorras {fmt(ahorro)}
                  </span>
                )}
              </p>
            </div>
            <div className="resumen__acciones">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={copiar}
                data-state={copiado ? "copiado" : undefined}
              >
                {copiado ? "Copiado ✓" : "Copiar cotización"}
              </button>
              <a
                className="btn btn--primary"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Enviar por WhatsApp
              </a>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
