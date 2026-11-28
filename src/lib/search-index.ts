import { COMPONENTS } from "./registry";
import { sitePages } from "./site-pages";

export type SearchGroup = "Components" | "Pages" | "Props";

export type SearchItem = {
  id: string;
  group: SearchGroup;
  title: string;
  hint: string;
  href: string;
  /** Lowercase haystack: name, short description, and the slug or path. */
  text: string;
};

const componentHrefs = new Set(COMPONENTS.map((component) => `/components/${component.slug}`));

function pageId(path: string): string {
  const cleaned = path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  return `page-${cleaned.length > 0 ? cleaned : "home"}`;
}

export const SEARCH_ITEMS: readonly SearchItem[] = [
  ...COMPONENTS.map((component) => ({
    id: `component-${component.slug}`,
    group: "Components" as const,
    title: component.name,
    hint: component.summary,
    href: `/components/${component.slug}`,
    text: `${component.name} ${component.summary} ${component.slug}`.toLowerCase(),
  })),
  ...sitePages()
    .filter((page) => !componentHrefs.has(page.path))
    .map((page) => ({
      id: pageId(page.path),
      group: "Pages" as const,
      title: page.title,
      hint: page.description,
      href: page.path,
      text: `${page.title} ${page.description} ${page.path}`.toLowerCase(),
    })),
  ...COMPONENTS.flatMap((component) =>
    component.props.map((prop, index) => ({
      id: `prop-${component.slug}-${index}`,
      group: "Props" as const,
      title: prop.name,
      hint: `${component.name} · ${prop.type} · ${prop.note}`,
      href: `/components/${component.slug}#props`,
      text: `${prop.name} ${prop.type} ${prop.note} ${component.name} ${component.slug}`.toLowerCase(),
    })),
  ),
];

export function filterSearch(items: readonly SearchItem[], query: string): SearchItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...items];
  return items.filter((item) => item.text.includes(needle));
}

/** cmdk score. The unique id is the value; the haystack is the keywords. */
export function commandFilter(_value: string, search: string, keywords: string[] = []): number {
  const needle = search.trim().toLowerCase();
  if (!needle) return 1;
  return keywords.join(" ").toLowerCase().includes(needle) ? 1 : 0;
}
