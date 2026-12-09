import type { SocialLink } from "@/types";

export const personalInfo = {
  name: "Victor Manuel García Rojas",
  brand: "Code Strokes",
  role: "Full-Stack Developer",
  secondaryRole: "Software Engineer",
  location: "Estado de México, México",
  email: "grojasvictor@gmail.com",
  github: "https://github.com/GRVictor",
  linkedin: "https://linkedin.com/in/victor-garc%C3%ADa-245150357",
  availableForOpportunities: false,
  availabilityLabel: "Disponible para nuevas oportunidades",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://codestrokes.tech",
} as const;

export const siteConfig = {
  title: `${personalInfo.brand} | ${personalInfo.role}`,
  socialImage: new URL("/code-strokes-share-v2.jpg", personalInfo.siteUrl).href,
  socialImageAlt: "Code Strokes · Victor García, Full-Stack Developer",
  description:
    "Ingeniero de software full-stack. Desarrollo plataformas SaaS y aplicaciones empresariales multiplataforma con Flutter, Laravel y PostgreSQL.",
  heroStatement:
    "Desarrollo aplicaciones web y sistemas empresariales orientados a resolver procesos reales de negocio, desde la interfaz hasta la infraestructura.",
  about:
    "Soy Ingeniero en Desarrollo y Gestión de Software y curso la Maestría en Innovación Empresarial en la UDEMEX. Diseño y desarrollo aplicaciones multiplataforma y sistemas empresariales, desde la interfaz hasta la infraestructura. Mi trabajo incluye Monsync, una plataforma SaaS que permite operar sin conexión, y PARMEX, un prototipo de denuncias confidenciales.",
} as const;

export const navigation = [
  { label: "Inicio", href: "/" },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Sobre mí", href: "/sobre-mi" },
  { label: "Contacto", href: "/contacto" },
] as const;

export const socialLinks: SocialLink[] = [
  { label: "GitHub", href: personalInfo.github, type: "github" },
  { label: "LinkedIn", href: personalInfo.linkedin, type: "linkedin" },
  { label: "Correo", href: `mailto:${personalInfo.email}`, type: "email" },
];
