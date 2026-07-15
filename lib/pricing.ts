// Precios de paquetes_precios.csv — actualizar aquí cuando cambie la lista.
// WHATSAPP_PHONE: número con código de país y sin "+".
// Si el chat no abre en algún teléfono, probar con "5218681088143".
export const WHATSAPP_PHONE = "528681088143";

export type Categoria = "Mensual" | "Solo creativo";

export interface Paquete {
  id: string;
  categoria: Categoria;
  nombre: string;
  incluye: string[];
  precioIndividual: number;
  precio: number;
  ahorro: number;
}

export const PAQUETES: Paquete[] = [
  {
    id: "arranque",
    categoria: "Mensual",
    nombre: "Arranque",
    incluye: [
      "Gestión de contenido",
      "8 diseños gráficos",
      "2 reels generales sin sesión",
    ],
    precioIndividual: 3900,
    precio: 3500,
    ahorro: 400,
  },
  {
    id: "crecimiento",
    categoria: "Mensual",
    nombre: "Crecimiento",
    incluye: [
      "Gestión de contenido",
      "8 diseños gráficos",
      "1 sesión fotográfica",
      "4 reels cortos (sesión incluida)",
    ],
    precioIndividual: 9000,
    precio: 8000,
    ahorro: 1000,
  },
  {
    id: "marca-fuerte",
    categoria: "Mensual",
    nombre: "Marca Fuerte",
    incluye: [
      "Gestión de contenido",
      "12 diseños gráficos",
      "1 sesión fotográfica",
      "6 reels cortos",
      "1 reel largo (estimado)",
      "Configuración de campañas",
    ],
    precioIndividual: 15800,
    precio: 14000,
    ahorro: 1800,
  },
  {
    id: "foto-basico",
    categoria: "Solo creativo",
    nombre: "Foto Básico",
    incluye: ["1 sesión fotográfica (10 fotos)"],
    precioIndividual: 1000,
    precio: 1000,
    ahorro: 0,
  },
  {
    id: "contenido-mixto",
    categoria: "Solo creativo",
    nombre: "Contenido Mixto",
    incluye: [
      "1 sesión fotográfica",
      "1 sesión de video",
      "4 reels cortos (sesión incluida)",
    ],
    precioIndividual: 6000,
    precio: 5300,
    ahorro: 700,
  },
  {
    id: "reels-pack",
    categoria: "Solo creativo",
    nombre: "Reels Pack",
    incluye: ["4 reels cortos (sesión incluida)"],
    precioIndividual: 5000,
    precio: 4500,
    ahorro: 500,
  },
  {
    id: "cobertura-completa",
    categoria: "Solo creativo",
    nombre: "Cobertura Completa",
    incluye: [
      "1 sesión fotográfica",
      "6 reels cortos",
      "1 reel largo (estimado)",
    ],
    precioIndividual: 8800,
    precio: 7700,
    ahorro: 1100,
  },
];

export interface Servicio {
  id: string;
  nombre: string;
  detalle?: string;
  precio: number;
}

export const SERVICIOS: Servicio[] = [
  {
    id: "diseno",
    nombre: "Diseño gráfico / publicación",
    precio: 250,
  },
  {
    id: "reel-corto",
    nombre: "Reel corto",
    detalle: "10–45 s",
    precio: 1250,
  },
  {
    id: "reel-largo",
    nombre: "Reel largo",
    detalle: "45 s – 1:30 min",
    precio: 1850,
  },
  {
    id: "sesion-foto",
    nombre: "Sesión fotográfica",
    detalle: "10 fotos editadas · 1 locación · 1 hora",
    precio: 1000,
  },
  {
    id: "sesion-video",
    nombre: "Sesión de video",
    detalle: "3–4 horas · 1 locación",
    precio: 850,
  },
  {
    id: "campanas",
    nombre: "Configuración y optimización de campañas",
    precio: 1500,
  },
  {
    id: "reel-general",
    nombre: "Reel general sin sesión",
    precio: 450,
  },
  {
    id: "gestion",
    nombre: "Gestión de contenido",
    precio: 1000,
  },
];

export const formatoMXN = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

// Regla de la sesión de video en "Arma tu paquete":
// con 1–3 reels (cortos o largos) la sesión es obligatoria y se cobra;
// con 4 o más va incluida sin costo; sin reels queda a elección del cliente.
export const ID_SESION_VIDEO = "sesion-video";
export const IDS_REELS_CON_SESION = ["reel-corto", "reel-largo"];
export const UMBRAL_SESION_INCLUIDA = 4;

export type EstadoSesionVideo = "manual" | "obligatoria" | "incluida";

export function estadoSesionVideo(reels: number): EstadoSesionVideo {
  if (reels === 0) return "manual";
  return reels < UMBRAL_SESION_INCLUIDA ? "obligatoria" : "incluida";
}
