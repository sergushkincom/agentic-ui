"use client";

import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, SearchIcon } from "@/components/ui/command";
import { DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { commandFilter, filterSearch, SEARCH_ITEMS, type SearchGroup, type SearchItem } from "@/lib/search-index";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const GROUPS: readonly SearchGroup[] = ["Components", "Pages", "Props"];

const ITEMS_BY_GROUP: Record<SearchGroup, SearchItem[]> = {
  Components: [],
  Pages: [],
  Props: [],
};

for (const item of SEARCH_ITEMS) ITEMS_BY_GROUP[item.group].push(item);

function resultCount(query: string) {
  const count = filterSearch(SEARCH_ITEMS, query).length;
  if (count === 0) return "0 results";
  if (count === 1) return "1 result";
  return `${count} results`;
}

export function CommandMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat) return;
      if (document.documentElement.hasAttribute("data-expanded-preview")) return;
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setQuery("");
      setOpen((current) => !current);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function onOpenChange(next: boolean) {
    if (next) setQuery("");
    setOpen(next);
  }

  function openItem(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search"
      description="Search components by name or description. Arrow keys move, Enter opens, Escape closes."
      label="Search components"
      filter={commandFilter}
      showCloseButton={false}
      trigger={
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label="Search ⌘K"
            aria-keyshortcuts="Control+K Meta+K"
            className="group inline-flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] text-[13px] text-[var(--fg-muted)] transition-[color,background-color,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[color-mix(in_srgb,var(--fg)_32%,var(--border))] hover:bg-[var(--surface-2)] hover:text-[var(--fg)] focus-visible:border-[var(--fg)] focus-visible:text-[var(--fg)] motion-reduce:transition-none sm:w-56 sm:justify-start sm:px-3 md:w-64"
          >
            <SearchIcon />
            <span className="hidden min-w-0 flex-1 truncate text-left sm:inline">Search</span>
            <kbd className="site-kbd pointer-events-none hidden sm:inline-flex">⌘K</kbd>
          </button>
        </DialogTrigger>
      }
    >
      <CommandInput
        placeholder="Search components"
        onValueChange={setQuery}
        end={
          <DialogClose className="site-kbd inline-flex shrink-0 hover:bg-[var(--surface-2)]">Esc</DialogClose>
        }
      />
      <div className="sr-only" aria-live="polite">
        {query.trim() ? resultCount(query) : ""}
      </div>
      <CommandList label="Search results">
        <CommandEmpty>No matches.</CommandEmpty>
        {GROUPS.map((label) => (
          <CommandGroup key={label} heading={label}>
            {ITEMS_BY_GROUP[label].map((item) => (
              <CommandItem key={item.id} value={item.id} keywords={[item.text]} onSelect={() => openItem(item.href)}>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate">{item.title}</span>
                  <span className="truncate text-[12px] text-[var(--fg-muted)]">{item.hint}</span>
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
