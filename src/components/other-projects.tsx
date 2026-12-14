import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { GitHubIcon } from "@/components/brand-icons";
import { CardTitle } from "@/components/ui/card";
import type { Project } from "@/types";

export function OtherProjects({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-background/50 px-6 py-10 text-center">
        <p className="text-sm font-medium">Próximamente se agregarán proyectos documentados.</p>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          Esta sección está preparada para proyectos académicos y experimentos cuando exista información verificada sobre ellos.
        </p>
      </div>
    );
  }

  return (
    <div className={projects.length <= 2 ? "grid gap-10 sm:grid-cols-2" : "grid gap-10 sm:grid-cols-2 lg:grid-cols-3"}>
      {projects.map((project) => (
        <article className="flex flex-col gap-4" key={project.slug}>
          <Link
            aria-label={`Ver caso de estudio: ${project.title}`}
            className="project-preview"
            href={`/proyectos/${project.slug}`}
          >
            <Image
              alt={project.imageAlt}
              fill
              sizes="(max-width: 640px) 100vw, 640px"
              src={project.image}
            />
          </Link>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-xs text-muted-foreground">
                {project.type} · {project.year}{project.imageIsMockup ? " · Representación visual" : ""}
              </p>
              {project.repositoryUrl ? (
                <a aria-label={`Repositorio de ${project.title}`} className="rounded-sm text-muted-foreground hover:text-foreground" href={project.repositoryUrl} rel="noreferrer" target="_blank">
                  <GitHubIcon className="size-4" />
                </a>
              ) : null}
            </div>
            <CardTitle className="text-lg">
              <Link className="underline-offset-4 hover:underline" href={`/proyectos/${project.slug}`}>{project.title}</Link>
            </CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">{project.shortDescription}</p>
            {project.stack.length ? (
              <p className="font-mono text-xs leading-5 text-muted-foreground">{project.stack.slice(0, 3).join(" · ")}</p>
            ) : null}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link className="inline-flex items-center gap-2 text-sm font-medium hover:underline" href={`/proyectos/${project.slug}`}>
              Ver detalles <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            {project.liveUrl ? (
              <a className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground hover:underline" href={project.liveUrl} rel="noreferrer" target="_blank">
                Ver sitio <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
