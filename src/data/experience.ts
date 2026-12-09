import type { Education, Experience, Language } from "@/types";

export const experiences: Experience[] = [
  {
    company: "Tecnologías Plásticas Jorial",
    role: "Full-Stack Software Engineer",
    startDate: "2024",
    endDate: "Actualidad",
    description:
      "Diseño y desarrollo Monsync, una plataforma de gestión empresarial multiplataforma, y el sitio corporativo de Jorial, que reúne su catálogo, blog y canales de contacto.",
    achievements: [
      "Desarrollo de 17 módulos de Monsync con Flutter, Dart y Riverpod, con operación sin conexión y sincronización de datos.",
      "Desarrollo del backend con Laravel y PostgreSQL e integración de facturación CFDI 4.0, pagos y suscripciones.",
      "Implementación de 246 pruebas automatizadas entre la aplicación y el servidor.",
      "Diseño y desarrollo del sitio corporativo de Jorial, incluido el catálogo con buscador, fichas de producto y blog.",
    ],
    technologies: ["Flutter", "Dart", "Riverpod", "Laravel", "PostgreSQL", "SQLite", "Docker", "DigitalOcean"],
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
