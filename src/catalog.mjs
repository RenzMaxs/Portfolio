import entries from "./projects.json" with { type: "json" };

export const repo = "https://github.com/RenzMaxs/Portfolio";
export const catalog = entries.map(project => {
  const folder = "projects/" + project.id + "/";
  const preview = folder + (project.entry || "index.html");
  return {
    ...project,
    preview,
    href: project.href || preview,
    github: project.github || repo + "/tree/main/projects/" + project.id,
    routeLabel: project.routeLabel || project.name,
    cover: project.cover && folder + project.cover,
  };
});
