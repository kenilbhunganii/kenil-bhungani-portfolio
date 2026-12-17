import { handler, body, log } from "@/lib/http";
import { listProjects, saveProject } from "@/lib/projects";
import { project } from "@/lib/validation";
export const GET = handler(async () => listProjects(false), { admin: true });
export const POST = handler(async req => {
  const b = await body(req, project); const id = await saveProject(b);
  await log(`Created project "${b.slug}"`); return { id };
}, { admin: true });
