import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "plataforma-empresarial-erp-crm-pos",
    title: "Monsync — Punto de venta e inventario",
    shortDescription:
      "Punto de venta para negocios mexicanos que reúne caja, inventario por sucursal, crédito a clientes y facturación CFDI 4.0. Permite seguir cobrando sin conexión.",
    type: "Plataforma empresarial",
    year: "2024 - Actualidad",
    stack: [],
    featured: true,
    image: "/projects/monsync-site.webp",
    imageAlt: "Portada del sitio oficial de Monsync con el mensaje Cobra aunque falle el internet",
    overview:
      "Monsync es un punto de venta para negocios mexicanos, disponible en Windows y desde el navegador.",
    problem:
      "Una pyme necesita gestionar ventas, inventario y clientes desde el mismo sistema y seguir trabajando cuando se interrumpe la conexión.",
    solution:
      "El personal puede cobrar y emitir tickets durante un corte de internet. Al volver la conexión, las ventas se sincronizan entre cajas y sucursales.",
    myRole: "Diseñé y desarrollé la aplicación, desde la experiencia de caja hasta las funciones de inventario y facturación.",
    features: [
      "Ventas y cortes de caja, con inventario por sucursal que se actualiza con cada venta.",
      "Crédito a clientes y permisos para cajeros, vendedores y encargados.",
      "Facturación CFDI 4.0, con factura global mensual y autofacturación desde el ticket.",
      "Funciones por giro, como comandas para restaurantes y órdenes de servicio para talleres.",
    ],
    gallery: [
      {
        src: "/projects/monsync-demo.webp",
        alt: "Demostración pública del panel de inicio de Monsync en una laptop",
        caption: "Demostración del panel de inicio en el sitio oficial",
      },
      {
        src: "/projects/monsync-web.webp",
        alt: "Pantalla pública de Monsync con opciones para iniciar sesión y crear una cuenta",
        caption: "Pantalla de bienvenida de Monsync web",
      },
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
    title: "JORIAL — Plataforma web y catálogo digital B2B",
    shortDescription:
      "Sitio corporativo para explorar más de 4,300 productos, consultar sus presentaciones y preparar solicitudes de cotización sin crear una cuenta.",
    type: "Sitio corporativo",
    year: "2024 - Actualidad",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Laravel", "Filament"],
    featured: false,
    image: "/projects/jorial-site.webp",
    imageAlt: "Portada de JORIAL con el titular Empaque industrial. Precisión y una fotografía de empaques",
    overview:
      "La plataforma reúne la presencia corporativa de JORIAL, su catálogo digital de productos y un recorrido para solicitar cotizaciones para compras empresariales.",
    problem:
      "Quien compra insumos para un negocio necesita comparar presentaciones y consultar especificaciones antes de pedir una cotización de varios productos.",
    solution:
      "Desde el catálogo se pueden filtrar productos, revisar presentaciones comerciales y reunir los artículos en una lista. La solicitud se envía al equipo de ventas sin crear una cuenta.",
    features: [
      "Catálogo paginado con búsqueda, filtros por categoría y una vista para productos de la línea sustentable.",
      "Fichas con clave de producto, especificaciones y selector de presentación comercial.",
      "Lista de cotización con cantidades y notas por artículo.",
      "Información y contacto comercial para solicitar fabricación personalizada.",
    ],
    architecture:
      "La plataforma reúne un sitio público en Next.js y un panel de administración en Filament. Laravel conecta la experiencia pública con la gestión del catálogo.",
    myRole:
      "Diseñé y desarrollé la experiencia pública, desde la navegación del catálogo y las fichas de producto hasta el flujo de cotización.",
    gallery: [
      {
        src: "/projects/jorial-catalog-view.webp",
        alt: "Catálogo de JORIAL con filtros por categoría y cuadrícula de productos",
        caption: "Catálogo digital y filtros por categoría",
      },
      {
        src: "/projects/jorial-product-view.webp",
        alt: "Ficha de un guante de nitrilo con selector de presentación y botón para añadirlo a la cotización",
        caption: "Ficha de producto y selección para cotizar",
      },
    ],
    liveUrl: "https://www.jorial.com.mx/",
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
