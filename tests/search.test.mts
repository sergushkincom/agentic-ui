import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { COMPONENTS } from "../src/lib/registry.ts";
import { commandFilter, SEARCH_ITEMS, filterSearch } from "../src/lib/search-index.ts";
import { sitePages } from "../src/lib/site-pages.ts";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("search", () => {
  it("indexes every component, page, and prop", () => {
    const ids = new Set<string>();
    for (const item of SEARCH_ITEMS) {
      assert.equal(ids.has(item.id), false, item.id);
      ids.add(item.id);
    }

    for (const component of COMPONENTS) {
      const item = SEARCH_ITEMS.find((entry) => entry.group === "Components" && entry.href === `/components/${component.slug}`);
      assert.ok(item, component.slug);
      assert.equal(item.title, component.name);
      assert.equal(item.hint, component.summary);
      assert.match(item.text, new RegExp(component.name.toLowerCase()));
      assert.match(item.text, new RegExp(component.summary.toLowerCase().slice(0, 24).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }

    for (const page of sitePages()) {
      if (COMPONENTS.some((component) => page.path === `/components/${component.slug}`)) continue;
      assert.ok(SEARCH_ITEMS.some((item) => item.group === "Pages" && item.href === page.path), page.path);
    }

    for (const component of COMPONENTS) {
      for (const prop of component.props) {
        const hits = filterSearch(SEARCH_ITEMS, prop.name).filter((item) => item.href === `/components/${component.slug}#props`);
        assert.ok(hits.some((item) => item.title === prop.name), `${component.slug} ${prop.name}`);
      }
    }
  });

  it("filters by component name and description, and an empty query returns the whole index", () => {
    assert.equal(filterSearch(SEARCH_ITEMS, "   ").length, SEARCH_ITEMS.length);
    const ask = filterSearch(SEARCH_ITEMS, "askBelow");
    assert.ok(ask.some((item) => item.href === "/components/confidence-bar#props"));
    const card = filterSearch(SEARCH_ITEMS, "AgentDecisionCard");
    assert.ok(card.some((item) => item.group === "Components" && item.href === "/components/agent-decision-card"));
    const described = filterSearch(SEARCH_ITEMS, "token by token");
    assert.ok(described.some((item) => item.group === "Components" && item.href === "/components/streaming-text"));
    assert.equal(filterSearch(SEARCH_ITEMS, "not-a-real-prop-zz").length, 0);

    for (const item of SEARCH_ITEMS) {
      const shown = commandFilter(item.id, "token by token", [item.text]) > 0;
      assert.equal(shown, item.text.includes("token by token"), item.id);
    }
    assert.equal(commandFilter("component-streaming-text", "   ", ["streamingtext"]), 1);
  });

  it("is a command dialog the header can open from the keyboard", () => {
    const header = read("src/components/site/site-header.tsx");
    assert.match(header, /<CommandMenu \/>/);
    const menu = read("src/components/site/command-menu.tsx");
    assert.match(menu, /event\.metaKey \|\| event\.ctrlKey/);
    assert.match(menu, /CommandDialog/);
    assert.match(menu, /keywords=\{\[item\.text\]\}/);
    assert.match(menu, /aria-keyshortcuts="Control\+K Meta\+K"/);
    const command = read("src/components/ui/command.tsx");
    assert.match(command, /from "cmdk"/);
    assert.match(command, /vimBindings=\{false\}/);
    const dialog = read("src/components/ui/dialog.tsx");
    assert.match(dialog, /@radix-ui\/react-dialog/);
    assert.match(dialog, /DialogTitle/);
    assert.match(dialog, /aria-modal="true"/);
    assert.doesNotMatch(read("package.json"), /"motion"|"framer-motion"/);
  });
});
