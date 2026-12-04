"use client";

import "@xyflow/react/dist/base.css";
import {
  Background,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  getBezierPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { useEffect, useMemo, useState } from "react";
import { ConfidenceBar, RunNode, type RunNodeStatus } from "@/components/agentic";
import { itemLabel } from "@/components/agentic/run-node";
import { buttonClass } from "@/components/agentic/marks";
import {
  FLOW_ASK_BELOW,
  FLOW_FRAMES,
  FLOW_LINKS,
  FLOW_STEPS,
  FLOW_TICK_MS,
  FLOW_WAIT_FRAME,
  type FlowStepId,
} from "@/lib/flow-run";

type StepData = {
  name: string;
  subtitle: string;
  status: RunNodeStatus;
  items: number;
  actor: "agent" | "human";
  confidence?: number;
};
type StepNode = Node<StepData, "step">;

type ItemsData = { items: number; live: boolean };
type ItemsEdge = Edge<ItemsData, "items">;

/** A RunNode from the library with two handles. React Flow owns position, the library owns the look. */
function StepNodeView({ data }: NodeProps<StepNode>) {
  return (
    <div className="w-[16rem]">
      <Handle type="target" position={Position.Left} isConnectable={false} className="aui-flow-handle" />
      <RunNode name={data.name} subtitle={data.subtitle} status={data.status} items={data.items} actor={data.actor} />
      {data.confidence !== undefined && (
        <div className="mt-2 max-w-[18rem] rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2">
          <ConfidenceBar value={data.confidence} askBelow={FLOW_ASK_BELOW} basis="1 line differs in price by 2%" compact />
        </div>
      )}
      <Handle type="source" position={Position.Right} isConnectable={false} className="aui-flow-handle" />
    </div>
  );
}

/** The edge says how many items moved along it, the way RunGraph labels its links. */
function ItemsEdgeView({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: EdgeProps<ItemsEdge>) {
  const [path, labelX, labelY] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  const items = data?.items ?? 0;
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        style={{
          stroke: items > 0 ? "var(--fg-muted)" : "var(--border)",
          strokeWidth: 1.5,
          strokeDasharray: data?.live ? "4 4" : undefined,
        }}
        className={data?.live ? "aui-flow-live" : undefined}
      />
      {items > 0 && (
        <EdgeLabelRenderer>
          <span
            className="nodrag nopan pointer-events-none absolute rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-1.5 py-px font-[family-name:var(--mono)] text-[11px] text-[var(--fg-muted)]"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {itemLabel(items)}
          </span>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes = { step: StepNodeView };
const edgeTypes = { items: ItemsEdgeView };

const STATUS_WORD: Record<RunNodeStatus, string> = { pending: "pending", running: "running", ok: "done", error: "failed" };

/**
 * The invoice run as a branching graph. Each node is the library's RunNode, the edges carry item counts,
 * and the run stops at the person until they confirm. Drag, pan and zoom come from React Flow.
 */
export function FlowRun() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = FLOW_FRAMES[index];
  const last = index === FLOW_FRAMES.length - 1;
  const waiting = index === FLOW_WAIT_FRAME;

  useEffect(() => {
    if (!playing || waiting || last) return;
    const id = setTimeout(() => setIndex((i) => i + 1), FLOW_TICK_MS);
    return () => clearTimeout(id);
  }, [playing, waiting, last, index]);

  const [positions, setPositions] = useState(() =>
    Object.fromEntries(FLOW_STEPS.map((s) => [s.id, { x: s.x, y: s.y }])) as Record<FlowStepId, { x: number; y: number }>,
  );

  const nodes = useMemo<StepNode[]>(
    () =>
      FLOW_STEPS.map((step) => {
        const status = current.status[step.id];
        return {
          id: step.id,
          type: "step",
          position: positions[step.id],
          ariaLabel: `${step.name}, ${STATUS_WORD[status]}. ${current.subtitle[step.id]}`,
          data: {
            name: step.name,
            subtitle: current.subtitle[step.id],
            status,
            items: current.items[step.id],
            actor: step.actor,
            confidence: step.id === "match" ? current.confidence : undefined,
          },
        };
      }),
    [current, positions],
  );

  const edges = useMemo<ItemsEdge[]>(
    () =>
      FLOW_LINKS.map((link) => ({
        id: `${link.from}-${link.to}`,
        source: link.from,
        target: link.to,
        type: "items",
        data: {
          items: current.status[link.from] === "ok" ? current.items[link.from] : 0,
          live: current.status[link.to] === "running",
        },
      })),
    [current],
  );

  function run() {
    setIndex(1);
    setPlaying(true);
  }

  function restart() {
    setPlaying(false);
    setIndex(0);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {waiting ? (
          <button type="button" className={buttonClass.primary} onClick={() => setIndex((i) => i + 1)}>
            Confirm cost centre
          </button>
        ) : (
          <button type="button" className={buttonClass.primary} onClick={run} disabled={playing && !last}>
            {last ? "Run again" : "Run"}
          </button>
        )}
        <button type="button" className={buttonClass.secondary} onClick={restart}>
          Restart
        </button>
      </div>
      <p aria-live="polite" className="text-[13px] leading-relaxed text-[var(--fg-muted)]">
        {current.announcement}
      </p>
      <div className="aui-flow h-[24rem] overflow-hidden sm:h-[30rem] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-2)]">
        <ReactFlow<StepNode, ItemsEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={(changes) =>
            setPositions((prev) => {
              let next = prev;
              for (const change of changes) {
                if (change.type === "position" && change.position) {
                  next = { ...next, [change.id]: change.position };
                }
              }
              return next;
            })
          }
          nodesConnectable={false}
          elementsSelectable={false}
          deleteKeyCode={null}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.15}
          maxZoom={1.5}
        >
          <Background gap={16} size={1} color="var(--border)" />
          <Controls showInteractive={false} />
          <MiniMap
            className="max-sm:!hidden"
            style={{ width: 160, height: 96 }}
            pannable
            zoomable
            nodeColor={(n) => (n.id === "confirm" ? "var(--human)" : "var(--agent)")} maskColor="var(--surface-2)" />
        </ReactFlow>
      </div>
    </div>
  );
}
