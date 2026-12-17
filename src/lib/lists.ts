import { schema as s } from "@/db";
import { HttpError } from "./http";
export function listTable(kind: string) {
  if (kind === "skills") return s.skills;
  if (kind === "experience") return s.experience as unknown as typeof s.skills;
  if (kind === "education") return s.education as unknown as typeof s.skills;
  throw new HttpError(404, "Unknown list.");
}
