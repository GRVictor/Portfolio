import type { Education, Experience, Language } from "@/types";

export const experiences: Experience[] = [
  {
    company: "Tecnologías Plásticas Jorial",
    role: "Full-Stack Software Engineer",
    startDate: "2024",
    endDate: "Actualidad",
    description:
      "Diseño y desarrollo Monsync, una plataforma de gestión empresarial multiplataforma, y el sitio B2B de JORIAL, que reúne el catálogo y las solicitudes de cotización.",
    achievements: [
      "Desarrollo de Monsync para gestionar ventas, inventario por sucursal y facturación CFDI 4.0.",
      "Diseño de un flujo de caja que permite seguir cobrando y emitir tickets durante cortes de internet.",
      "Diseño y desarrollo del catálogo B2B de JORIAL, con búsqueda, filtros, fichas de producto y una lista para solicitar cotizaciones.",
    ],
    technologies: [],
  },
  {
    company: "Tecnologías Plásticas Jorial",
    role: "Estadías Profesionales",
    startDate: "2024",
    endDate: "2024",
    description:
      "Etapa profesional enfocada en mejorar la experiencia visual y operativa de módulos ERP en fase beta. Esta colaboración evolucionó posteriormente hacia la posición de Full-Stack Developer dentro de la empresa.",
    achievements: [
      "Maquetación y mejora visual de cinco módulos ERP en fase beta.",
      "Optimización de consistencia, usabilidad e interfaz en cinco procesos empresariales clave.",
      "Adaptación de las interfaces a requerimientos operativos reales del negocio.",
    ],
    technologies: [],
  },
];

export const education: Education[] = [
  {
    institution: "Universidad Digital del Estado de México (UDEMEX)",
    program: "Maestría en Innovación Empresarial",
    period: "En curso",
  },
  {
    institution: "Universidad Tecnológica del Valle de Toluca",
    program: "Ingeniería en Desarrollo y Gestión de Software",
    period: "2024",
    credential: "Cédula profesional 14815402",
  },
  {
    institution: "Universidad Tecnológica de Tehuacán",
    program: "Técnico Superior Universitario en Desarrollo de Software Multiplataforma",
    period: "2021",
    credential: "Cédula profesional 14815427",
  },
];

export const languages: Language[] = [
  { name: "Español", level: "Nativo" },
  { name: "Inglés", level: "Intermedio (B2)" },
];

export const professionalStrengths = [
  "Pensamiento analítico",
  "Orientación a resultados",
  "Aprendizaje continuo",
  "Comunicación profesional",
] as const;
