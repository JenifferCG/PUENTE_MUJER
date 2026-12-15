import { FormEvent, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchPuenteData } from "./services/puenteData";
import type { Categoria, Organizacion, RecursoConRelaciones } from "./types/database";
import { supabase } from "./utils/supabase";

type IconName =
  | "home"
  | "food"
  | "briefcase"
  | "scale"
  | "heart"
  | "shield"
  | "search"
  | "arrow"
  | "mail"
  | "phone"
  | "map"
  | "calendar"
  | "users"
  | "book"
  | "lock"
  | "check"
  | "menu"
  | "close";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    food: (
      <>
        <path d="M5 3v7M8 3v7M5 7h3M6.5 10v11" />
        <path d="M16 3c-2 2-2.5 7 0 9v9M16 3v9" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </>
    ),
    scale: (
      <>
        <path d="M12 3v18M5 6h14M7 6l-4 8h8L7 6ZM17 6l-4 8h8l-4-8ZM8 21h8" />
      </>
    ),
    heart: (
      <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M14 7l5 5-5 5" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    ),
    map: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
        <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

interface UiResource {
  icon: IconName;
  title: string;
  text: string;
  color: string;
  categoryId?: number | null;
  categoryName?: string | null;
  // raw record for modal detail
  raw?: RecursoConRelaciones;
}

interface UiOrganization {
  initials: string;
  name: string;
  tag: string;
  description: string;
  services: string[];
  contact: string;
  // raw DB fields for modal
  telefono?: string | null;
  email?: string | null;
  sitio_web?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  // DB id for linking resources
  id?: number;
}

const CARD_COLORS = ["rose", "sage", "mauve", "sand"] as const;

function getIconForResource(title: string, categoryName?: string | null): IconName {
  const text = `${title} ${categoryName || ""}`.toLocaleLowerCase("es");
  if (text.includes("vivienda") || text.includes("hogar") || text.includes("alojamiento") || text.includes("acogida")) return "home";
  if (text.includes("alimento") || text.includes("comida") || text.includes("nutrición")) return "food";
  if (text.includes("empleo") || text.includes("trabajo") || text.includes("formación") || text.includes("laboral")) return "briefcase";
  if (text.includes("jurídic") || text.includes("legal") || text.includes("trámite") || text.includes("administrativ") || text.includes("padrón")) return "scale";
  if (text.includes("violencia") || text.includes("protección") || text.includes("seguridad") || text.includes("emergencia")) return "shield";
  if (text.includes("psicológ") || text.includes("salud") || text.includes("bienestar") || text.includes("emocional")) return "heart";
  return "heart";
}

function mapRecursoToUi(rec: RecursoConRelaciones, index: number): UiResource {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  const icon = getIconForResource(rec.titulo, rec.categoria?.nombre);
  const text = rec.requisitos
    ? `${rec.descripcion || ""}${rec.descripcion ? " · " : ""}Requisitos: ${rec.requisitos}`
    : rec.descripcion || "";
  return {
    icon,
    title: rec.titulo,
    text,
    color,
    categoryId: rec.categoria_id,
    categoryName: rec.categoria?.nombre || null,
    raw: rec,
  };
}

function mapOrganizacionToUi(org: Organizacion, relatedRecursos: RecursoConRelaciones[]): UiOrganization {
  const words = org.nombre.trim().split(/\s+/);
  const initials = words.length > 1
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : org.nombre.slice(0, 2).toUpperCase();

  const orgRecursos = relatedRecursos.filter((r) => r.organizacion_id === org.id);
  const categoryNames = Array.from(
    new Set(orgRecursos.map((r) => r.categoria?.nombre).filter(Boolean))
  ) as string[];

  const services = categoryNames.length > 0 ? categoryNames : ["Orientación", "Apoyo local"];
  const contact = org.telefono || org.email || org.sitio_web || "Contacto en orientación";

  return {
    id: org.id,
    initials: initials || "PM",
    name: org.nombre,
    tag: "ORGANIZACIÓN",
    description: org.descripcion || "Entidad colaboradora con Puente Mujer en Valencia.",
    services,
    contact,
    telefono: org.telefono,
    email: org.email,
    sitio_web: org.sitio_web,
    direccion: org.direccion,
    ciudad: org.ciudad,
  };
}

const demoResources: UiResource[] = [
  {
    icon: "home" as IconName,
    title: "Vivienda y alojamiento",
    text: "Opciones de acogida, alquiler y orientación para encontrar un hogar seguro.",
    color: "rose",
    categoryName: "Alojamiento",
  },
  {
    icon: "food" as IconName,
    title: "Alimentación y necesidades básicas",
    text: "Acceso a alimentos, ropa, higiene y recursos esenciales para el día a día.",
    color: "sage",
    categoryName: "Alimentación",
  },
  {
    icon: "briefcase" as IconName,
    title: "Empleo y formación",
    text: "Cursos, orientación laboral y apoyo para dar el siguiente paso profesional.",
    color: "mauve",
    categoryName: "Empleo y formación",
  },
  {
    icon: "scale" as IconName,
    title: "Orientación jurídica y administrativa",
    text: "Información clara sobre trámites, empadronamiento y situación migratoria.",
    color: "sand",
    categoryName: "Asesoría jurídica",
  },
  {
    icon: "heart" as IconName,
    title: "Atención psicológica y bienestar",
    text: "Espacios de escucha y acompañamiento emocional, siempre sin juicios.",
    color: "rose",
    categoryName: "Apoyo psicológico",
  },
  {
    icon: "shield" as IconName,
    title: "Protección ante situaciones de violencia",
    text: "Orientación confidencial y acceso a redes de protección especializadas.",
    color: "sage",
    categoryName: "Protección y emergencias",
  },
];

const demoOrganizations: UiOrganization[] = [
  {
    initials: "PV",
    name: "Punto Violeta Valencia",
    tag: "EJEMPLO DEMOSTRATIVO",
    description:
      "Espacio ficticio de primera acogida y orientación integral para mujeres recién llegadas.",
    services: ["Acogida", "Asesoría", "Acompañamiento"],
    contact: "hola@ejemplo-puente.org",
    email: "hola@ejemplo-puente.org",
  },
  {
    initials: "RM",
    name: "Red Mujer Migrante",
    tag: "EJEMPLO DEMOSTRATIVO",
    description: "Asociación ficticia de apoyo mutuo, formación e integración sociolaboral.",
    services: ["Empleo", "Formación", "Comunidad"],
    contact: "+34 960 000 000",
    telefono: "+34 960 000 000",
  },
  {
    initials: "CC",
    name: "Casa Cercana",
    tag: "EJEMPLO DEMOSTRATIVO",
    description: "Entidad ficticia dedicada al bienestar emocional y la creación de redes seguras.",
    services: ["Bienestar", "Talleres", "Orientación"],
    contact: "contacto@casacercana-ejemplo.org",
    email: "contacto@casacercana-ejemplo.org",
  },
];

const communityItems = [
  {
    icon: "calendar" as IconName,
    eyebrow: "PRÓXIMAMENTE",
    title: "Círculo de bienvenida",
    text: "Un encuentro tranquilo para conocernos, compartir experiencias y resolver dudas sobre la vida en Valencia.",
  },
  {
    icon: "users" as IconName,
    eyebrow: "COMUNIDAD",
    title: "Red de compañeras",
    text: "Conecta con mujeres que comparten camino, intereses y ganas de crear nuevas oportunidades.",
  },
  {
    icon: "book" as IconName,
    eyebrow: "GUÍA PRÁCTICA",
    title: "Primeros pasos en Valencia",
    text: "Información sencilla sobre transporte, salud, padrón, formación y servicios públicos.",
  },
];

// ---------------------------------------------------------------------------
// Modal primitives
// ---------------------------------------------------------------------------

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}

function Modal({ open, onClose, label, children }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Move focus into panel when it opens
  useEffect(() => {
    if (open && panelRef.current) {
      const firstFocusable = panelRef.current.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      firstFocusable?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div ref={panelRef} className="modal-panel" tabIndex={-1}>
        <button className="modal-close" onClick={onClose} aria-label="Cerrar">
          <Icon name="close" size={19} />
        </button>
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ResourceModal
// ---------------------------------------------------------------------------

interface ResourceModalProps {
  resource: UiResource | null;
  onClose: () => void;
}

function ResourceModal({ resource, onClose }: ResourceModalProps) {
  const rec = resource?.raw ?? null;
  return (
    <Modal open={resource !== null} onClose={onClose} label={resource?.title ?? "Recurso"}>
      {resource && (
        <div className="modal-body">
          <div className="modal-eyebrow">
            <span className={`resource-icon ${resource.color}`} style={{ marginBottom: 0 }}>
              <Icon name={resource.icon} />
            </span>
            {resource.categoryName && (
              <span className="modal-category">{resource.categoryName}</span>
            )}
          </div>
          <h2 className="modal-title">{resource.title}</h2>

          {rec?.descripcion && (
            <div className="modal-section">
              <span className="modal-label">Descripción</span>
              <p>{rec.descripcion}</p>
            </div>
          )}

          {rec?.requisitos && (
            <div className="modal-section">
              <span className="modal-label">Requisitos</span>
              <p>{rec.requisitos}</p>
            </div>
          )}

          {rec?.organizacion?.nombre && (
            <div className="modal-section">
              <span className="modal-label">Organización responsable</span>
              <p>{rec.organizacion.nombre}</p>
            </div>
          )}

          {rec?.enlace && (
            <div className="modal-section">
              <a
                href={rec.enlace}
                target="_blank"
                rel="noopener noreferrer"
                className="modal-link-button"
              >
                Acceder al recurso <Icon name="arrow" size={16} />
              </a>
            </div>
          )}

          <button className="modal-cta primary-button" onClick={onClose}>
            Volver <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// OrgModal
// ---------------------------------------------------------------------------

interface OrgModalProps {
  org: UiOrganization | null;
  relatedResources: UiResource[];
  onClose: () => void;
}

function OrgModal({ org, relatedResources, onClose }: OrgModalProps) {
  const orgResources = org?.id != null
    ? relatedResources.filter((r) => r.raw?.organizacion_id === org.id)
    : [];

  return (
    <Modal open={org !== null} onClose={onClose} label={org?.name ?? "Organización"}>
      {org && (
        <div className="modal-body">
          <div className="modal-eyebrow">
            <span className="org-logo" style={{ flexShrink: 0 }}>{org.initials}</span>
            <span className="demo-tag">{org.tag}</span>
          </div>
          <h2 className="modal-title">{org.name}</h2>

          {org.description && (
            <div className="modal-section">
              <span className="modal-label">Descripción</span>
              <p>{org.description}</p>
            </div>
          )}

          {(org.direccion || org.ciudad) && (
            <div className="modal-section">
              <span className="modal-label">Dirección</span>
              <p>{[org.direccion, org.ciudad].filter(Boolean).join(", ")}</p>
            </div>
          )}

          {org.telefono && (
            <div className="modal-section modal-row">
              <Icon name="phone" size={15} />
              <a href={`tel:${org.telefono}`}>{org.telefono}</a>
            </div>
          )}

          {org.email && (
            <div className="modal-section modal-row">
              <Icon name="mail" size={15} />
              <a href={`mailto:${org.email}`}>{org.email}</a>
            </div>
          )}

          {org.sitio_web && (
            <div className="modal-section modal-row">
              <Icon name="arrow" size={15} />
              <a href={org.sitio_web} target="_blank" rel="noopener noreferrer">
                {org.sitio_web}
              </a>
            </div>
          )}

          {orgResources.length > 0 && (
            <div className="modal-section">
              <span className="modal-label">Recursos asociados</span>
              <ul className="modal-resource-list">
                {orgResources.map((r) => (
                  <li key={r.title}>
                    <span
                      className={`resource-icon ${r.color}`}
                      style={{ width: 32, height: 32, marginBottom: 0, flexShrink: 0 }}
                    >
                      <Icon name={r.icon} size={16} />
                    </span>
                    <span>{r.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {org.services.length > 0 && orgResources.length === 0 && (
            <div className="modal-section">
              <span className="modal-label">Servicios</span>
              <div className="tags" style={{ marginTop: 10 }}>
                {org.services.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          )}

          <button className="modal-cta primary-button" onClick={onClose}>
            Volver <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </Modal>
  );
}

// ---------------------------------------------------------------------------

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">("all");
  const [submitted, setSubmitted] = useState(false);
  const [categoriesList, setCategoriesList] = useState<Categoria[]>([]);
  const [resourcesList, setResourcesList] = useState<UiResource[]>(demoResources);
  const [organizationsList, setOrganizationsList] = useState<UiOrganization[]>(demoOrganizations);
  const [isFallback, setIsFallback] = useState<boolean>(true);

  // Modal state
  const [activeResource, setActiveResource] = useState<UiResource | null>(null);
  const [activeOrg, setActiveOrg] = useState<UiOrganization | null>(null);

  // "Ver todas" toggle for organizations section
  const ORG_PREVIEW_COUNT = 3;
  const [showAllOrgs, setShowAllOrgs] = useState(false);
  const visibleOrgs = showAllOrgs ? organizationsList : organizationsList.slice(0, ORG_PREVIEW_COUNT);

  const closeResource = useCallback(() => setActiveResource(null), []);
  const closeOrg = useCallback(() => setActiveOrg(null), []);

  useEffect(() => {
    let isMounted = true;
    fetchPuenteData().then((result) => {
      if (!isMounted) return;
      setIsFallback(result.isFallback);
      setCategoriesList(result.categorias);

      if (result.status === "success") {
        setResourcesList(result.recursos.map((r, i) => mapRecursoToUi(r, i)));
        setOrganizationsList(
          result.organizaciones.map((o) => mapOrganizacionToUi(o, result.recursos)),
        );
      } else if (result.status === "empty") {
        setResourcesList([]);
        setOrganizationsList([]);
      } else {
        setResourcesList(demoResources);
        setOrganizationsList(demoOrganizations);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const filterCategories = useMemo(() => {
    if (categoriesList.length > 0) {
      return [
        { id: "all" as const, nombre: "Todas" },
        ...categoriesList.map((c) => ({ id: c.id, nombre: c.nombre })),
      ];
    }
    return [
      { id: "all" as const, nombre: "Todas" },
      { id: 1, nombre: "Alojamiento" },
      { id: 2, nombre: "Alimentación" },
      { id: 3, nombre: "Empleo y formación" },
      { id: 4, nombre: "Asesoría jurídica" },
      { id: 5, nombre: "Apoyo psicológico" },
      { id: 6, nombre: "Protección y emergencias" },
      { id: 7, nombre: "Comunidad" },
    ];
  }, [categoriesList]);

  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return resourcesList.filter((item) => {
      // 1. Filtro por texto libre en título, texto o nombre de categoría
      const matchesQuery =
        !normalizedQuery ||
        `${item.title} ${item.text} ${item.categoryName || ""}`
          .toLocaleLowerCase("es")
          .includes(normalizedQuery);

      // 2. Filtro por categoría seleccionada
      let matchesCategory = true;
      if (selectedCategoryId !== "all") {
        const selectedCatObj = filterCategories.find((c) => c.id === selectedCategoryId);
        const selectedName = selectedCatObj ? selectedCatObj.nombre.toLocaleLowerCase("es") : "";

        matchesCategory =
          (item.categoryId !== undefined &&
            item.categoryId !== null &&
            item.categoryId === selectedCategoryId) ||
          Boolean(
            item.categoryName &&
              item.categoryName.toLocaleLowerCase("es") === selectedName,
          ) ||
          item.title.toLocaleLowerCase("es").includes(selectedName) ||
          item.text.toLocaleLowerCase("es").includes(selectedName);
      }

      return matchesQuery && matchesCategory;
    });
  }, [query, selectedCategoryId, resourcesList, filterCategories]);

  function navigate(id: string) {
    setMenuOpen(false);
    scrollTo(id);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);

  const nombre = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const mensaje = String(formData.get("message") || "").trim();

  if (!supabase) {
    alert("No se pudo conectar con el servicio. Inténtalo más tarde.");
    return;
  }

  const { error } = await supabase
    .from("solicitudes_orientacion")
    .insert({
      nombre,
      email,
      mensaje,
      consentimiento: true
    });

  if (error) {
    console.error("Error al guardar la solicitud:", error);
    alert("No se pudo enviar la solicitud. Inténtalo de nuevo.");
    return;
  }

  setSubmitted(true);
  form.reset();
}

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Puente Mujer, ir al inicio">
          <span className="brand-mark">
            <span />
          </span>
          <span>
            <strong>PUENTE</strong> MUJER<small>Valencia · España</small>
          </span>
        </a>
        <nav className={menuOpen ? "nav open" : "nav"} aria-label="Navegación principal">
          {[
            ["inicio", "Inicio"],
            ["ayuda", "Encuentra ayuda"],
            ["organizaciones", "Organizaciones"],
            ["comunidad", "Comunidad"],
            ["contacto", "Contacto"],
          ].map(([id, label]) => (
            <button key={id} onClick={() => navigate(id)}>
              {label}
            </button>
          ))}
          <button className="nav-cta" onClick={() => navigate("contacto")}>
            Pedir orientación
          </button>
        </nav>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </header>

      <section id="inicio" className="hero">
        <div className="hero-shape hero-shape-one" />
        <div className="hero-copy">
          <span className="eyebrow">
            <span /> UN LUGAR SEGURO PARA TI
          </span>
          <h1>
            No estás sola.
            <br />
            <em>Estamos para ayudarte.</em>
          </h1>
          <p>
            Un puente hacia nuevas oportunidades en Valencia. Encuentra orientación, apoyo y una
            comunidad que te acompaña.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => scrollTo("ayuda")}>
              Encuentra el apoyo que necesitas <Icon name="arrow" size={19} />
            </button>
            <button className="text-button" onClick={() => scrollTo("comunidad")}>
              Conoce la comunidad <span>↓</span>
            </button>
          </div>
          <div className="trust-line">
            <span>
              <Icon name="lock" size={16} /> Privado y confidencial
            </span>
            <span>
              <Icon name="heart" size={16} /> Humano y cercano
            </span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="photo-frame">
            <img
              src="/images/puente-mujer-hero.jpg"
              alt="Grupo de amigas caminando juntas en una ciudad mediterránea"
            />
            <div className="photo-wash" />
          </div>
          <div className="floating-note">
            <span className="note-icon">
              <Icon name="heart" size={19} />
            </span>
            <span>
              <strong>Tu historia importa</strong>
              <small>Te escuchamos sin juzgar</small>
            </span>
          </div>
          <div className="sun-mark">✦</div>
        </div>
      </section>

      <section id="ayuda" className="section help-section">
        <div className="section-heading centered">
          <span className="eyebrow">
            <span /> ESTAMOS PARA ORIENTARTE <span />
          </span>
          <h2>
            ¿En qué podemos <em>ayudarte?</em>
          </h2>
          <p>Explora recursos y encuentra la orientación adecuada para tu momento.</p>
        </div>
        <label className="search-box">
          <Icon name="search" size={21} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca por ejemplo: vivienda, empleo, trámites..."
          />
          <span>{filteredResources.length} recursos</span>
        </label>
        <div className="category-filters" role="tablist" aria-label="Filtrar por categoría">
          {filterCategories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={String(cat.id)}
                type="button"
                className={`category-pill ${isSelected ? "active" : ""}`}
                onClick={() => setSelectedCategoryId(cat.id)}
                role="tab"
                aria-selected={isSelected}
              >
                {cat.nombre}
              </button>
            );
          })}
        </div>
        <div className="resource-grid">
          {filteredResources.map((item, idx) => (
            <button
              className="resource-card"
              key={`${item.title}-${idx}`}
              onClick={() => setActiveResource(item)}
              aria-haspopup="dialog"
            >
              <span className={`resource-icon ${item.color}`}>
                <Icon name={item.icon} />
              </span>
              <span className="card-number">{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className="card-link">
                Ver recursos <Icon name="arrow" size={17} />
              </span>
            </button>
          ))}
        </div>
        {filteredResources.length === 0 && (
          <div className="empty-state">
            {query.trim() || selectedCategoryId !== "all"
              ? "No encontramos recursos para este criterio o categoría. Escríbenos y te ayudaremos a orientarte."
              : "No hay recursos registrados actualmente."}
          </div>
        )}
      </section>

      <section id="organizaciones" className="section organizations-section">
        <div className="section-heading split">
          <div>
            <span className="eyebrow">
              <span /> RED DE APOYO LOCAL
            </span>
            <h2>
              Organizaciones que
              <br />
              <em>tienden puentes</em>
            </h2>
          </div>
          <p>
            Conoce entidades y asociaciones que trabajan por el bienestar, la integración y los
            derechos de mujeres y personas migrantes en Valencia.
          </p>
        </div>
        <div className="notice">
          <Icon name="shield" size={19} />
          <span>
            {isFallback ? (
              <>
                <strong>Directorio demostrativo.</strong> Los nombres y contactos que aparecen aquí
                son ejemplos ficticios para mostrar cómo funcionará la plataforma.
              </>
            ) : (
              <>
                <strong>Directorio de organizaciones.</strong> Entidades y asociaciones de apoyo
                conectadas con Puente Mujer en Valencia.
              </>
            )}
          </span>
        </div>
        {organizationsList.length === 0 ? (
          <div className="empty-state">No hay organizaciones registradas actualmente.</div>
        ) : (
          <div className="org-grid">
            {visibleOrgs.map((org, idx) => (
              <article
                className="org-card org-card--clickable"
                key={`${org.name}-${idx}`}
                onClick={() => setActiveOrg(org)}
                role="button"
                tabIndex={0}
                aria-haspopup="dialog"
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setActiveOrg(org); }}
              >
                <div className="org-top">
                  <span className="org-logo">{org.initials}</span>
                  <span className="demo-tag">{org.tag}</span>
                </div>
                <h3>{org.name}</h3>
                <p>{org.description}</p>
                <div className="tags">
                  {org.services.map((service) => (
                    <span key={service}>{service}</span>
                  ))}
                </div>
                <div className="org-contact">
                  <span>
                    <Icon
                      name={
                        org.contact.startsWith("+")
                          ? "phone"
                          : org.contact.includes("@")
                            ? "mail"
                            : "map"
                      }
                      size={17}
                    />
                    {org.contact}
                  </span>
                  <button
                    aria-label={`Ver detalles de ${org.name}`}
                    onClick={(e) => { e.stopPropagation(); setActiveOrg(org); }}
                  >
                    <Icon name="arrow" size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        {organizationsList.length > ORG_PREVIEW_COUNT && (
          <button
            className="outline-button"
            onClick={() => setShowAllOrgs((prev) => !prev)}
          >
            {showAllOrgs
              ? `Ver menos organizaciones`
              : `Ver todas las organizaciones (${organizationsList.length})`}{" "}
            <Icon name="arrow" size={18} />
          </button>
        )}
      </section>

      <section id="comunidad" className="section community-section">
        <div className="community-intro">
          <span className="eyebrow light">
            <span /> CRECER JUNTAS
          </span>
          <h2>
            Una comunidad que se siente <em>como en casa</em>
          </h2>
          <p>
            Compartir, aprender y conectar. Porque empezar una nueva etapa es más fácil cuando la
            recorremos acompañadas.
          </p>
        </div>
        <div className="community-grid">
          {communityItems.map((item) => (
            <article className="community-card" key={item.title}>
              <span className="community-icon">
                <Icon name={item.icon} />
              </span>
              <span className="community-eyebrow">{item.eyebrow}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <button onClick={() => scrollTo("contacto")}>
                Quiero saber más <Icon name="arrow" size={17} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="contacto" className="section contact-section">
        <div className="contact-copy">
          <span className="eyebrow">
            <span /> HABLEMOS CON CALMA
          </span>
          <h2>
            Cuéntanos qué
            <br />
            <em>necesitas</em>
          </h2>
          <p>
            No tienes que saber exactamente por dónde empezar. Escríbenos con tus propias palabras y
            te ayudaremos a encontrar el siguiente paso.
          </p>
          <div className="privacy-card">
            <span>
              <Icon name="lock" size={23} />
            </span>
            <div>
              <strong>Tu privacidad es lo primero</strong>
              <p>
                No pedimos documentación ni información sensible. Solo necesitamos lo imprescindible
                para poder responderte.
              </p>
            </div>
          </div>
          <div className="emergency-note">
            <strong>¿Estás en peligro inmediato?</strong>
            <br />
            Llama al <a href="tel:112">112</a> o al <a href="tel:016">016</a>. El 016 no deja rastro
            en la factura.
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          {submitted && (
            <div className="success-message">
              <Icon name="check" size={20} />
              <span>
                <strong>Mensaje preparado correctamente.</strong>
                <br />
                Gracias por confiar en Puente Mujer.
              </span>
            </div>
          )}
          <div className="form-heading">
            <span>PEDIR ORIENTACIÓN</span>
            <p>Respondemos habitualmente en 24–48 horas.</p>
          </div>
          <label>
            Nombre <small>(opcional)</small>
            <input name="name" placeholder="¿Cómo quieres que te llamemos?" />
          </label>
          <label>
            Correo electrónico <span>*</span>
            <input name="email" type="email" required placeholder="tu@email.com" />
          </label>
          <label>
            ¿En qué podemos ayudarte? <span>*</span>
            <textarea
              name="message"
              required
              rows={5}
              placeholder="Cuéntanos brevemente tu situación. No incluyas datos sensibles como números de documento..."
            />
          </label>
          <label className="consent">
            <input type="checkbox" required />
            <span>
              He leído y acepto la <a href="#privacidad">política de privacidad</a> y autorizo el
              uso de mis datos para recibir orientación.
            </span>
          </label>
          <button className="primary-button wide" type="submit">
            Enviar solicitud de orientación <Icon name="arrow" size={19} />
          </button>
          <p className="form-foot">
            <Icon name="lock" size={14} /> Tu información se trata de forma confidencial.
          </p>
        </form>
      </section>

      <footer>
        <div className="footer-brand">
          <a className="brand light-brand" href="#inicio">
            <span className="brand-mark">
              <span />
            </span>
            <span>
              <strong>PUENTE</strong> MUJER<small>Valencia · España</small>
            </span>
          </a>
          <p>
            Orientación, apoyo y comunidad para mujeres que construyen una nueva vida en Valencia.
          </p>
        </div>
        <div>
          <strong>Explora</strong>
          <button onClick={() => scrollTo("ayuda")}>Encuentra ayuda</button>
          <button onClick={() => scrollTo("organizaciones")}>Organizaciones</button>
          <button onClick={() => scrollTo("comunidad")}>Comunidad</button>
        </div>
        <div>
          <strong>Información</strong>
          <button>Privacidad</button>
          <button>Aviso legal</button>
          <button>Accesibilidad</button>
        </div>
        <div className="footer-help">
          <strong>¿Necesitas ayuda?</strong>
          <p>Estamos aquí para escucharte.</p>
          <button onClick={() => scrollTo("contacto")}>
            Contactar ahora <Icon name="arrow" size={16} />
          </button>
        </div>
        <div className="footer-bottom">
          <span>© 2025 Puente Mujer. Proyecto demostrativo.</span>
          <span>Hecho con cuidado en Valencia</span>
        </div>
      </footer>

      {/* ── Modales ── */}
      <ResourceModal resource={activeResource} onClose={closeResource} />
      <OrgModal org={activeOrg} relatedResources={resourcesList} onClose={closeOrg} />
    </main>
  );
}
