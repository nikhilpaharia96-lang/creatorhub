import type { Request } from "express";

/**
 * Express 5 types route params as `string | string[]` (the array form
 * only occurs for wildcard segments, which this API never uses). This
 * narrows a param to a plain string so it can be passed to Prisma and
 * other typed APIs without casts scattered through the route files.
 */
export function param(req: Request, name: string): string {
  const value = req.params[name];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}
