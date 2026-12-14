import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { GitHubIcon } from "@/components/brand-icons";
import { Button } from "@/components/ui/button";
import { CardTitle } from "@/components/ui/card";
import type { Project } from "@/types";

export function ProjectCard({ project }: { project: Project }) {
  const href = `/proyectos/${project.slug}`;

  return (
    <article className="grid items-center gap-5 md:grid-cols-[1.1fr_0.9fr] md:gap-8 lg:gap-12">
      <Link aria-label={`Ver caso de estudio: ${project.title}`} className="project-preview" href={href}>
        <Image
          alt={project.imageAlt}
          fill
          sizes="(max-width: 767px) 100vw, 55vw"
          src={project.image}
        />
      </Link>
      <div className="min-w-0 space-y-3">
        <p className="font-mono text-xs text-muted-foreground">
          {project.type}{project.imageIsMockup ? " · Representación visual" : ""}
        </p>
        <CardTitle className="text-xl sm:text-2xl">
          <Link className="underline-offset-4 hover:underline" href={href}>{project.title}</Link>
        </CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">{project.shortDescription}</p>
        {project.impact?.length ? (
          <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-muted-foreground">
            {project.impact.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
          </ul>
        ) : null}
        {project.stack.length ? (
          <p className="font-mono text-xs leading-5 text-muted-foreground">{project.stack.slice(0, 7).join(" · ")}</p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild className="px-0" variant="link">
            <Link href={href}>Ver caso de estudio <ArrowUpRight aria-hidden="true" /></Link>
          </Button>
          {project.repositoryUrl ? (
            <Button asChild size="icon" variant="ghost">
              <a aria-label={`Repositorio de ${project.title}`} href={project.repositoryUrl} rel="noreferrer" target="_blank">
                <GitHubIcon />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
