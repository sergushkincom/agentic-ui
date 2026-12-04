import type { Metadata } from "next";
import Link from "next/link";
import { FlowRun } from "./flow-run";

export const metadata: Metadata = {
  title: "Agent run in React Flow",
  description:
    "The same invoice run as a branching graph in React Flow: RunNode and ConfidenceBar as custom nodes, item counts on the edges, and a person in the path before payment.",
};

const USED: { slug: string; name: string }[] = [
  { slug: "run-node", name: "RunNode" },
  { slug: "confidence-bar", name: "ConfidenceBar" },
];

export default function ReactFlowPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:py-14">
      <header className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <p className="font-[family-name:var(--mono)] text-[12px] text-[var(--fg-muted)]">Example</p>
        <h1 className="site-display">An agent run in React Flow</h1>
        <p className="text-[15px] leading-relaxed text-[var(--fg-muted)] sm:text-[17px]">
          RunGraph draws a short chain. When a run branches, put the same components into a canvas you already use. Here the
          invoice INV-2041 is read, the order and the goods receipt are looked up side by side, the match waits for both, and
          a person confirms the cost centre before anything is paid.
        </p>
      </header>

      <FlowRun />

      <div className="mx-auto flex w-full max-w-xl flex-col gap-3 text-[13px] leading-relaxed text-[var(--fg-muted)]">
        <p>
          The library stays free of React Flow. Only this page installs <code>@xyflow/react</code>: each node is a custom
          node type that renders a RunNode, and each edge is a custom edge that says how many items moved. React Flow
          handles drag, pan, zoom, the minimap and keyboard focus on nodes.
        </p>
        <p className="text-xs">Fake data, the same invoice as the component demos. Nothing is sent and no model is called.</p>
        <p>
          Components used:{" "}
          {USED.map((c, i) => (
            <span key={c.slug}>
              {i > 0 && ", "}
              <Link href={`/components/${c.slug}`} className="rounded-[var(--radius-sm)] text-[var(--accent)] underline-offset-2 hover:underline">
                {c.name}
              </Link>
            </span>
          ))}
          . Compare with the <Link href="/examples/agent-run" className="text-[var(--accent)] underline-offset-2 hover:underline">linear agent run</Link>.
        </p>
      </div>
    </main>
  );
}
