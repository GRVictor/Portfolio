import Image from "next/image";
import { FrequencyTuner } from "@/components/frequency-tuner";
import { PortfolioMotion } from "@/components/portfolio-motion";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { Code2, Database, Layers3, MapPin, Cloud, Terminal, PanelsTopLeft, Wrench } from "lucide-react";
import { personalInfo } from "@/config/site";
import { projects } from "@/data/projects";
import { experiences } from "@/data/experience";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";

const stackGroups = [
  { label: "Interfaces", icon: PanelsTopLeft, items: ["Flutter", "Dart", "Riverpod", "React", "Angular", "TypeScript", "JavaScript", "HTML5", "CSS3", "Sass", "Tailwind CSS"] },
  { label: "Backend y datos", icon: Database, items: ["Laravel", "PHP", "PostgreSQL", "SQLite", "Drift", "MySQL", "APIs REST", "Blade", "Filament"] },
  { label: "Infraestructura", icon: Cloud, items: ["Linux", "DigitalOcean", "Docker", "Caddy", "Google Cloud"] },
  { label: "Herramientas", icon: Wrench, items: ["Git", "GitHub", "Vite", "Web Crypto API", "Node.js"] },
];

export default function HomePage() {
  return (
    <PortfolioMotion>
      <section className="portfolio-hero wrap-shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow" data-reveal>VICTOR GARCÍA · SOFTWARE ENGINEER</p>
          <h1 id="hero-title" data-reveal data-reveal-delay="70">Ideas en<br /><em>modo</em><br /><span>realidad.</span></h1>
          <div className="hero-intro" data-reveal data-reveal-delay="140">
            <p>Soy Victor, <strong>Full-Stack Developer.</strong><br />Conecto diseño, código y lógica para construir software que resuelve problemas reales.</p>
            <div className="action-row"><a className="pill pill-lime" href="#proyectos">Explorar mi trabajo</a><Link className="text-link" href="/sobre-mi">Conóceme</Link></div>
          </div>
        </div>
        <div className="hero-art" data-reveal="right" data-reveal-delay="210">
          <div className="art-caption"><span>CODE STROKES</span><span>DE LA IDEA AL DEPLOY</span></div>
          <div className="code-signal" aria-hidden="true"><BrandMark /><span>FULL STACK / END TO END</span></div>
          <div className="art-sticker"><span>Frontend</span><b>meets</b><span>Backend.</span></div>
          <div className="art-bottom"><span>CREATIVE MIND.<br />ENGINEERING ROOTS.</span><span className="art-asterisk" aria-hidden="true"><BrandMark className="identity-symbol" /></span></div>
        </div>
        <div className="hero-foot" data-reveal><span><MapPin size={15} /> {personalInfo.location}</span><span>DISEÑAR. CONSTRUIR. ITERAR.</span><div><a href={personalInfo.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubIcon /></a><a href={personalInfo.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a></div></div>
      </section>
      <section className="tech-section wrap-shell" aria-labelledby="stack-title">
        <div className="tech-heading" data-reveal><div><p className="eyebrow">MI STACK</p><h2 id="stack-title">Las herramientas<br />detrás de cada idea.</h2></div><p><Terminal size={18} aria-hidden="true" /> {stackGroups.reduce((total, group) => total + group.items.length, 0)} tecnologías y herramientas</p></div>
        <div className="tech-groups">{stackGroups.map(({ label, icon: Icon, items }) => <div className="tech-group" key={label}><h3 data-reveal><Icon size={18} aria-hidden="true" />{label}</h3><ul>{items.map((name, index) => <li key={name} data-reveal data-reveal-delay={index * 30}><span className="tech-monogram" aria-hidden="true">{({ TypeScript: "TS", JavaScript: "JS", "Tailwind CSS": "TW", "APIs REST": "API", DigitalOcean: "DO", GitHub: "GH" } as Record<string, string>)[name] ?? name.slice(0, 2)}</span><span>{name}</span></li>)}</ul></div>)}</div>
      </section>
      <section className="about-block wrap-shell" id="sobre-mi" aria-labelledby="about-title">
        <div className="about-poster" data-reveal="left"><p className="eyebrow">DETRÁS DEL CÓDIGO</p><span className="poster-star" aria-hidden="true"><BrandMark className="identity-symbol" /></span><p>Curiosidad<br />como motor.<br /><em>Código como<br />lenguaje.</em></p><span className="poster-sign">VICTOR GARCÍA / CODE STROKES</span></div>
        <div className="about-copy" data-reveal data-reveal-delay="100"><p className="eyebrow">UN POCO SOBRE MÍ</p><h2 id="about-title">De entender el problema<br />a <em>hacerlo funcionar.</em></h2><p>Soy Ingeniero en Desarrollo y Gestión de Software y curso la Maestría en Innovación Empresarial en la UDEMEX.</p><p>Desarrollo aplicaciones multiplataforma y sistemas empresariales. Con Monsync, los negocios pueden seguir cobrando e imprimiendo tickets aunque se interrumpa la conexión.</p><div className="expertise-list"><span><Code2 /> Interfaces con intención</span><span><Database /> Lógica y datos conectados</span><span><Layers3 /> Sistemas de principio a fin</span></div><Link href="/sobre-mi" className="pill pill-outline">Más sobre mi trayectoria</Link></div>
        <FrequencyTuner />
      </section>
      <section className="projects-block" id="proyectos" aria-labelledby="projects-title"><div className="wrap-shell">
        <div className="section-heading" data-reveal><div><p className="eyebrow">UNA SELECCIÓN DE MI TRABAJO</p><h2 id="projects-title">Proyectos que<br /><em>he construido.</em></h2></div><Link className="pill pill-outline" href="/proyectos">Todos los proyectos</Link></div>
        <div className="work-grid">
          {projects.slice(0, 3).map((project, index) => {
            const href = `/proyectos/${project.slug}`;
            return (
              <article className="work-card" key={project.slug} data-reveal data-reveal-delay={index === 2 ? 100 : 0}>
                <Link className="project-preview" href={href} aria-label={`Explorar ${project.title}`}>
                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    fill
                    sizes={index === 0
                      ? "(max-width: 767px) calc(100vw - 40px), (max-width: 1416px) 55vw, 700px"
                      : "(max-width: 767px) calc(100vw - 40px), (max-width: 1416px) 50vw, 650px"}
                  />
                </Link>
                <div className="work-copy">
                  <p className="eyebrow">{project.type} · {project.year}{project.imageIsMockup ? " · Representación visual" : ""}</p>
                  <h3><Link href={href}>{project.title}</Link></h3>
                  <p>{project.shortDescription}</p>
                  {project.stack.length ? <div className="work-tech">{project.stack.slice(0, 4).map(item => <span key={item}>{item}</span>)}</div> : null}
                  <Link className="text-link" href={href}>Explorar proyecto</Link>
                </div>
              </article>
            );
          })}
        </div>
      </div></section>
      <section className="experience-block wrap-shell" aria-labelledby="experience-title"><div data-reveal><p className="eyebrow">APRENDER CONSTRUYENDO</p><h2 id="experience-title">El camino<br /><em>hasta aquí.</em></h2><p className="section-note">Cada reto, una nueva forma de pensar el software.</p></div><div className="career-list">{experiences.map(item => <article key={item.role} data-reveal><p className="eyebrow">{item.startDate} — {item.endDate}</p><h3>{item.role}</h3><p className="career-company">{item.company}</p><p>{item.description}</p></article>)}</div></section>
      <section className="contact-banner" aria-labelledby="contact-title"><div className="wrap-shell"><p className="eyebrow">LAS BUENAS IDEAS EMPIEZAN CON UNA CONVERSACIÓN</p><h2 id="contact-title" data-reveal>¿Qué vamos<br />a <em>construir?</em><span aria-hidden="true"><BrandMark className="identity-symbol" /></span></h2><div className="contact-bottom" data-reveal><p>Un proyecto, un reto técnico o una idea.<br />Me gustaría conocerla.</p><a className="pill pill-dark" href={`mailto:${personalInfo.email}`}>Hablemos por correo</a></div></div></section>
    </PortfolioMotion>
  );
}
