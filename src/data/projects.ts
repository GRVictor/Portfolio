import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "plataforma-empresarial-erp-crm-pos",
    title: "Monsync — Punto de venta e inventario",
    shortDescription:
      "Punto de venta para negocios mexicanos que reúne caja, inventario por sucursal, crédito a clientes y facturación CFDI 4.0. Permite seguir cobrando sin conexión.",
    type: "Plataforma empresarial",
    year: "2024 - Actualidad",
    stack: ["Flutter", "Dart", "Riverpod", "Laravel", "PHP", "PostgreSQL", "SQLite", "Drift", "Sanctum", "Laravel Reverb", "WebSockets", "Docker", "DigitalOcean", "Caddy", "Stripe", "Finkok"],
    featured: true,
    image: "/projects/inventory.svg",
    imageAlt: "Representación visual de un panel de gestión empresarial",
    imageIsMockup: true,
    confidentialNote: "La representación visual usa datos de ejemplo.",
    overview:
      "Diseñé y desarrollé Monsync como una plataforma SaaS para operar el punto de venta. Está disponible para Windows y desde el navegador. Su sitio oficial presenta las funciones, los planes y las opciones para empezar.",
    problem:
      "Una pyme necesita gestionar ventas, inventario y clientes desde el mismo sistema y seguir trabajando cuando se interrumpe la conexión.",
    solution:
      "La aplicación registra operaciones en una base local y las sincroniza con el servidor al recuperar la conexión. Integra facturación electrónica, suscripciones y herramientas para el punto de venta.",
    architecture:
      "El cliente de Flutter separa dominio, aplicación, infraestructura y presentación. Usa SQLite y Drift para el almacenamiento local y una cola transaccional (Transactional Outbox) para sincronizar operaciones. La API REST usa Laravel, Sanctum y PostgreSQL.",
    impact: [
      "17 módulos empresariales.",
      "Más de 40 permisos granulares por rol y sucursal.",
      "246 pruebas automatizadas entre la aplicación y el servidor.",
    ],
    infrastructure: "Contenericé los servicios con Docker y preparé la infraestructura en DigitalOcean con Caddy.",
    myRole: "Me encargué del diseño, la arquitectura, el desarrollo de la aplicación y la API, las integraciones, las pruebas y la preparación del despliegue.",
    features: [
      "Ventas y cortes de caja, con inventario por sucursal que se actualiza con cada venta.",
      "Crédito a clientes y permisos para cajeros, vendedores y encargados.",
      "Facturación CFDI 4.0 mediante el PAC Finkok.",
      "Factura global mensual automática y autofacturación con el código del ticket.",
      "Funciones según el giro, como mesas y cocina para restaurantes u órdenes de servicio para talleres.",
      "Suscripciones con Stripe Checkout y webhooks.",
      "Comunicación en tiempo real con WebSockets y Laravel Reverb.",
      "Impresión térmica en Windows e integración con lectores de códigos de barras.",
    ],
    technicalDecisions: [
      "Sincronización idempotente y versionada para manejar reintentos sin duplicar operaciones.",
      "Almacenamiento seguro, respaldos cifrados y auditoría de operaciones.",
      "Firmas digitales Ed25519 y actualizaciones firmadas.",
    ],
    productUrl: "https://monsync.com.mx/",
    liveUrl: "https://app.monsync.com.mx/",
  },
  {
    slug: "parmex",
    title: "PARMEX — Denuncias confidenciales",
    shortDescription:
      "Prototipo de denuncias cifradas desde el navegador. Segundo lugar en el Datatón Anticorrupción 2026.",
    type: "Prueba de concepto",
    year: "2026",
    stack: ["JavaScript", "Web Crypto API", "IndexedDB", "BroadcastChannel", "HTML5", "CSS3", "Node.js", "AES-GCM", "RSA-OAEP"],
    featured: true,
    image: "/projects/parmex.webp",
    imageAlt: "Portada editorial de PARMEX",
    overview:
      "PARMEX explora un flujo para presentar y gestionar denuncias confidenciales. El prototipo se diseñó con vistas a una futura integración con el Sistema de Denuncias Públicas (S5) de la Plataforma Digital Nacional.",
    solution:
      "La persona denunciante puede presentar un expediente desde el navegador y consultar su estado con un folio y un código de acceso. El prototipo incluye un tablero de revisión para autoridades.",
    architecture:
      "La aplicación usa JavaScript modular, IndexedDB para persistencia local y BroadcastChannel para coordinar cambios entre pestañas. El contenido se cifra desde el navegador con Web Crypto API, AES-256-GCM y RSA-OAEP con SHA-256.",
    features: [
      "Seguimiento de expedientes mediante folio y código de acceso.",
      "Limpieza de metadatos en imágenes para reducir la exposición de información personal.",
      "Tablero para revisar y gestionar denuncias.",
    ],
    impact: [
      "Segundo lugar en el Datatón Anticorrupción 2026 de la Plataforma Digital Nacional.",
      "21 pruebas automatizadas en Node.js.",
    ],
  },
  {
    slug: "sitio-corporativo-catalogo-jorial",
    title: "Sitio corporativo y catálogo Jorial",
    shortDescription:
      "Plataforma corporativa con catálogo de productos, buscador, blog y administración de contenido, actualmente en evolución hacia Laravel.",
    type: "Sitio corporativo",
    year: "2024 - Actualidad",
    stack: [
      "PHP",
      "Laravel",
      "MySQL",
      "JavaScript",
      "Sass",
      "Blade",
      "Tailwind CSS",
      "Filament",
      "Gulp",
      "Vite",
    ],
    featured: false,
    image: "/projects/jorial-corporate.webp",
    imageAlt: "Página principal del sitio corporativo de Tecnologías Plásticas Jorial",
    confidentialNote:
      "La captura corresponde exclusivamente al sitio público. La V2 no ha sido publicada y este caso no expone configuración, credenciales, datos administrativos ni código privado.",
    overview:
      "Proyecto web corporativo desarrollado para Tecnologías Plásticas Jorial. La versión pública reúne presencia institucional, catálogo de productos, búsqueda, blog y canales de contacto dentro de una aplicación PHP renderizada en servidor.",
    problem:
      "El reto técnico fue concentrar contenido institucional y un catálogo consultable en una experiencia responsive, permitiendo además actualizar productos y publicaciones sin modificar directamente las vistas.",
    solution:
      "La primera versión se construyó con una arquitectura MVC personalizada en PHP, persistencia MySQL y un panel propio para administrar productos y entradas. Actualmente existe una V2 no publicada que migra el núcleo del catálogo a Laravel y Filament.",
    architecture:
      "La versión pública utiliza un front controller, router propio, controladores, vistas PHP y modelos Active Record sobre MySQL. La V2 adopta Laravel, Eloquent y Blade, con administración mediante Filament y assets procesados con Vite.",
    myRole:
      "Diseñé y desarrollé el sitio corporativo, desde el catálogo y sus interfaces hasta el buscador y el panel de administración.",
    versions: [
      {
        name: "Versión pública",
        status: "En producción",
        description:
          "Aplicación PHP server-rendered con arquitectura MVC personalizada, catálogo paginado, búsqueda, blog, contacto y administración propia de productos y entradas.",
        stack: ["PHP", "MySQL", "JavaScript", "Sass", "Gulp"],
      },
      {
        name: "V2 Laravel",
        status: "En desarrollo / no publicada",
        description:
          "Evolución del catálogo con modelos Eloquent, categorías jerárquicas, búsqueda y filtros, URLs por slug, fichas de producto y panel administrativo con Filament.",
        stack: ["Laravel 12", "Blade", "Tailwind CSS", "Filament", "Vite"],
      },
    ],
    features: [
      "Catálogo paginado y fichas individuales de producto",
      "Buscador por nombre, medida y calibre",
      "Blog corporativo con publicaciones administrables",
      "Panel propio para gestionar productos y entradas",
      "Formulario de contacto con validación y envío mediante SMTP",
      "Navegación responsive y modo visual persistente",
    ],
    technicalDecisions: [
      "Separación de rutas, controladores, modelos y vistas mediante un MVC personalizado en la versión pública.",
      "Pipeline Gulp para compilar Sass, minificar assets y generar variantes de imágenes.",
      "Migración progresiva a Laravel y Eloquent para formalizar el dominio del catálogo.",
      "Uso de slugs, categorías jerárquicas, especificaciones flexibles y soft deletes en la V2.",
    ],
    gallery: [
      {
        src: "/projects/jorial-corporate.webp",
        alt: "Vista pública del sitio corporativo Jorial",
      },
    ],
    liveUrl: "https://www.jorial.com.mx",
  },
  {
    slug: "metal-festival-landing-page",
    title: "Metal Festival Landing Page",
    shortDescription:
      "Landing page temática para presentar la programación, bandas y opciones de boletos de un festival ficticio de música metal.",
    type: "Landing page",
    year: "2024",
    stack: ["HTML5", "Sass", "JavaScript", "Gulp", "NPM"],
    featured: false,
    academicNote: "Proyecto personal de práctica frontend desarrollado en 2024.",
    image: "/projects/metal-festival.webp",
    imageAlt: "Página principal de la landing Metal Festival",
    overview:
      "Sitio estático creado para explorar la construcción de una landing page temática, su organización visual y un flujo de trabajo frontend basado en Sass y Gulp.",
    problem:
      "El ejercicio consistió en organizar en una sola página la información de un festival ficticio: presentación, horarios, bandas y opciones de acceso.",
    solution:
      "Se construyó una experiencia de navegación por secciones con una identidad visual inspirada en el metal, un hero con video y componentes diferenciados para programación, galería y boletos.",
    features: [
      "Hero principal con video de fondo",
      "Navegación por secciones con desplazamiento suave",
      "Header fijo y resaltado de la sección activa",
      "Programación organizada por días y escenarios",
      "Galería dinámica de 21 imágenes con vista modal",
      "Presentación visual de opciones ficticias de boletos",
    ],
    technicalDecisions: [
      "Organización modular de estilos Sass en directorios base y layout.",
      "Automatización con Gulp para compilar Sass y minificar JavaScript.",
      "Procesamiento de imágenes con Sharp para generar miniaturas y formatos AVIF y WebP.",
      "Carga diferida de imágenes dentro de la galería.",
    ],
    gallery: [
      {
        src: "/projects/metal-festival.webp",
        alt: "Vista pública de la landing page Metal Festival",
      },
    ],
    liveUrl: "https://grvictor.github.io/metal_festival/",
    repositoryUrl: "https://github.com/GRVictor/metal_festival",
  },
];

// Agrega aquí proyectos académicos únicamente cuando exista información verificada.
export const academicProjects: Project[] = [];

export const featuredProjects = projects.filter((project) => project.featured);
export const otherProjects = [...projects.filter((project) => !project.featured), ...academicProjects];

export function getProjectBySlug(slug: string) {
  return [...projects, ...academicProjects].find((project) => project.slug === slug);
}

export const allProjects = [...projects, ...academicProjects];
