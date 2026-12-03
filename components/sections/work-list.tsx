import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";

/** Lista simples de trabalhos: uma linha inteira clicável por projeto. */
export function WorkList({ title, projects }: { title: string; projects: Project[] }) {
  return (
    <section className="border-t border-border">
      <div className="wrap py-[clamp(72px,8vw,120px)]">
        <h2 className="display text-[clamp(28px,3vw,52px)]">{title}</h2>
        <ul className="mt-10">
          {projects.map((project) => (
            <li key={project.slug} id={`trabalho-${project.slug}`} className="border-t border-border">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="group grid gap-1 py-6 md:-mx-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_9rem] md:items-baseline md:gap-8 md:rounded-xl md:px-4 md:transition-colors md:hover:bg-card md:focus-visible:bg-card"
              >
                <strong className="text-[clamp(20px,1.5vw,26px)] font-semibold transition-colors group-hover:text-accent group-focus-visible:text-accent">
                  {project.title}
                </strong>
                <span className="text-[17px] leading-snug text-muted-foreground">
                  {project.description}
                  <span className="mt-1.5 block text-[15px] text-muted-foreground/80">{project.stack.join(", ")}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[15px] text-muted-foreground transition-colors group-hover:text-foreground md:justify-end">
                  {project.linkLabel}
                  <ArrowUpRight aria-hidden className="size-4" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
