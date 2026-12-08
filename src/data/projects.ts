import { readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import { cache } from "react";
import type { Project } from "@/types/project";

type ProjectEntry = Omit<Project, "slug" | "description" | "blocks"> &
  Partial<Pick<Project, "description" | "blocks">> & { order?: number };

const projectDirectory = join(process.cwd(), "content", "projects");

export const getProjects = cache((): Project[] => {
  const entries = readdirSync(projectDirectory, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith(".json"))
    .map(({ name }) => {
      const entry = JSON.parse(readFileSync(join(projectDirectory, name), "utf8")) as ProjectEntry;
      const { order, description = "", blocks = [], ...project } = entry;

      return {
        order: order ?? Number.MAX_SAFE_INTEGER,
        project: { ...project, slug: parse(name).name, description, blocks },
      };
    });

  return entries
    .sort((a, b) => a.order - b.order || a.project.slug.localeCompare(b.project.slug))
    .map(({ project }) => project);
});

// Helper function to get a project by slug
export function getProjectBySlug(slug: string): Project | undefined {
  return getProjects().find((project) => project.slug === slug);
}

// Helper function to get all project slugs (for static generation)
export function getAllProjectSlugs(): string[] {
  return getProjects().map((project) => project.slug);
}

// Helper function to get the next project
export function getNextProject(currentSlug: string): Project | undefined {
  const projects = getProjects();
  const currentIndex = projects.findIndex((project) => project.slug === currentSlug);
  if (currentIndex === -1 || currentIndex === projects.length - 1) {
    return undefined; // No next project
  }
  return projects[currentIndex + 1];
}
