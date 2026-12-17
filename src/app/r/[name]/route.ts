import { COMPONENTS } from "@/lib/registry";
import { registryItem } from "@/lib/registry-item";

// Built once at deploy time, so `npx shadcn add .../r/<name>.json` reads a static file
// instead of starting a server function on every install (hosting rule 1, 13.12.2026).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return COMPONENTS.flatMap((c) => [{ name: `${c.slug}.json` }, { name: c.slug }]);
}

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  const slug = name.endsWith(".json") ? name.slice(0, -".json".length) : name;
  const item = registryItem(slug);
  if (!item) return Response.json({ error: "Unknown registry item." }, { status: 404 });
  return Response.json(item);
}
