"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { TriggerNode } from "./nodes/TriggerNode.jsx";
import { ActionNode } from "./nodes/ActionNode.jsx";
import { LogicNode } from "./nodes/LogicNode.jsx";
import { NodePalette } from "./NodePalette.jsx";
import { NodeConfigDrawer } from "./NodeConfigDrawer.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { validateWorkflow } from "@/lib/workflow/validator.js";
import {
  Play,
  Save,
  CheckCircle2,
  Check,
  AlertTriangle,
  ArrowLeft,
  PanelLeft,
  FlaskConical,
} from "lucide-react";

export function WorkflowEditor({ initialWorkflow, onSave }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialWorkflow?.title || "Untitled Automation");
  const [description, setDescription] = useState(initialWorkflow?.description || "");
  const [promptOpen, setPromptOpen] = useState(
    Boolean(initialWorkflow?.description && initialWorkflow?.title?.endsWith("..."))
  );
  const [isPublished, setIsPublished] = useState(initialWorkflow?.isPublished || false);

  const initialNodes = useMemo(() => {
    return initialWorkflow?.definition?.nodes || [
      {
        id: "node-1",
        type: "trigger",
        position: { x: 100, y: 150 },
        data: { label: "Manual Trigger", type: "MANUAL", config: {} },
      },
    ];
  }, [initialWorkflow]);

  const initialEdges = useMemo(() => {
    return initialWorkflow?.definition?.edges || [];
  }, [initialWorkflow]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [running, setRunning] = useState(false);
  const [runMode, setRunMode] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [paletteOpen, setPaletteOpen] = useState(true);

  const nodeTypes = useMemo(
    () => ({
      trigger: TriggerNode,
      action: ActionNode,
      logic: LogicNode,
    }),
    []
  );

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const handleAddNode = (item) => {
    const id = `node-${Date.now()}`;
    const newNode = {
      id,
      type: item.type,
      position: { x: 280 + Math.random() * 80, y: 150 + Math.random() * 80 },
      data: {
        label: item.label,
        type: item.subtype,
        config: {},
        description: item.desc,
      },
    };
    setNodes((nds) => [...nds, newNode]);
    setSelectedNode(newNode);
  };

  const handleUpdateNode = (updatedNode) => {
    setNodes((nds) => nds.map((n) => (n.id === updatedNode.id ? updatedNode : n)));
    setSelectedNode(updatedNode);
  };

  const handleDeleteNode = (nodeId) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    if (selectedNode?.id === nodeId) setSelectedNode(null);
  };

  const handleValidate = () => {
    const definition = { nodes, edges };
    const res = validateWorkflow(definition);
    setValidationResult(res);
  };

  const handleSave = async () => {
    setSaving(true);
    const definition = { nodes, edges };
    try {
      await onSave({
        title,
        description,
        isPublished,
        triggerType: nodes.find((n) => n.type === "trigger")?.data?.type || "MANUAL",
        definition,
      });
      handleValidate();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleTestRun = async (isSimulation = false) => {
    setRunning(true);
    setRunMode(isSimulation ? "simulation" : "live");
    try {
      const definition = { nodes, edges };
      const saved = await onSave({
        title,
        description,
        isPublished,
        triggerType: nodes.find((n) => n.type === "trigger")?.data?.type || "MANUAL",
        definition,
      });

      const workflowId = saved?.id || initialWorkflow?.id;
      if (workflowId) {
        const res = await fetch(`/api/workflows/${workflowId}/run`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isSimulation }),
        });
        const result = await res.json();
        if (result.execution) {
          router.push(`/app/executions/${result.execution.id}`);
        } else if (result.error) {
          alert(`Execution error: ${result.error}`);
        }
      }
    } catch (err) {
      console.error("Test run error:", err);
      alert("Failed to start run: " + err.message);
    } finally {
      setRunning(false);
      setRunMode(null);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden select-none">
      {/* Top IDE Studio Control Bar */}
      <div className="flex min-h-12 flex-wrap xl:flex-nowrap items-center justify-between gap-2 border-b border-border px-3 sm:px-4 py-1.5 bg-secondary shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Button
            variant="ghost"
            size="iconSm"
            onClick={() => router.push("/app/workflows")}
            className="h-7 w-7 text-muted-foreground shrink-0"
            title="Back to workflows"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Button>

          <Button
            variant="ghost"
            size="iconSm"
            onClick={() => setPaletteOpen(!paletteOpen)}
            className={`h-7 w-7 shrink-0 ${paletteOpen ? "text-foreground bg-popover" : "text-muted-foreground"}`}
            title={paletteOpen ? "Hide node palette" : "Show node palette"}
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-0.5 shrink-0" />

          <input
            type="text"
            value={title}
            title={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent font-semibold text-xs sm:text-sm text-foreground outline-none border-b border-transparent focus:border-primary px-1.5 py-0.5 rounded-none transition-colors min-w-[120px] w-full max-w-[320px] truncate"
            placeholder="Workflow Name"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPromptOpen(!promptOpen)}
            className={`h-6 px-2 text-[11px] font-mono whitespace-nowrap shrink-0 ${
              promptOpen ? "bg-popover text-foreground border border-border" : "text-muted-foreground hover:text-foreground"
            }`}
            title="View or edit full workflow prompt / description"
          >
            {promptOpen ? "Hide Prompt" : "Full Prompt"}
          </Button>

          <Badge
            variant={isPublished ? "success" : "outline"}
            dot
            className="cursor-pointer text-[10px] select-none hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
            onClick={() => setIsPublished(!isPublished)}
            title="Click to toggle publish status"
          >
            {isPublished ? "Active" : "Draft Mode"}
          </Badge>

          <span className="hidden lg:inline-flex items-center text-[11px] font-mono text-muted-foreground px-2 py-0.5 rounded bg-background border border-border whitespace-nowrap shrink-0">
            {nodes.length}V · {edges.length}E
          </span>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleValidate}
            className="h-7 px-2.5 text-xs font-mono whitespace-nowrap"
            title="Run Kahn's algorithm DAG cycle check"
          >
            Validate
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="h-7 px-2.5 text-xs gap-1.5 whitespace-nowrap"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#35C995]" />
                <span className="text-[#35C995] font-medium">Saved</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "Saving..." : "Save"}</span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handleTestRun(true)}
            disabled={running}
            className="h-7 px-2.5 text-xs gap-1.5 border-[#45B8D5]/40 text-[#45B8D5] hover:bg-[#45B8D5]/10 font-medium whitespace-nowrap"
            title="Test Run: Validates DAG node graph without external network dispatch"
          >
            {running && runMode === "simulation" ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#45B8D5] border-t-transparent" />
                <span>Testing...</span>
              </>
            ) : (
              <>
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Test Run</span>
              </>
            )}
          </Button>

          <Button
            size="sm"
            onClick={() => handleTestRun(false)}
            disabled={running}
            className="h-7 px-3 text-xs gap-1.5 font-semibold whitespace-nowrap"
            title="Run Workflow: Explicit immediate execution with live external services"
          >
            {running && runMode === "live" ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                <span>Executing...</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                <span>Run Workflow</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Collapsible Full Workflow Prompt / Description Panel */}
      {promptOpen && (
        <div className="border-b border-border bg-card/90 px-4 py-2.5 flex items-start gap-3 shrink-0 select-text">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground pt-1.5 shrink-0">
            Workflow Prompt
          </span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this workflow automates..."
            className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary resize-y leading-relaxed"
          />
        </div>
      )}

      {/* Editor Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {paletteOpen && <NodePalette onAddNode={handleAddNode} />}

        <div className="flex-1 h-full relative bg-background bg-dots-pattern">
          {validationResult && (
            <div className="absolute top-3 left-3 z-10 pointer-events-none">
              {validationResult.isValid ? (
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#35C995]/35 bg-card px-3 py-1.5 text-xs text-[#35C995] font-medium shadow-md">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Valid Acyclic DAG</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#F47782]/40 bg-card px-3 py-1.5 text-xs text-[#F47782] font-medium shadow-md max-w-md">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{validationResult.errors[0]}</span>
                </div>
              )}
            </div>
          )}

          <div className="hidden sm:flex items-center gap-2 absolute bottom-3 left-14 z-10 pointer-events-none rounded-md border border-border bg-secondary/95 px-2.5 py-1 text-[10px] font-mono text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-[#35C995]" />
            <span>Kahn&apos;s DAG Runtime · Click any node to inspect</span>
          </div>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background variant="dots" gap={20} size={1} color="rgba(163, 174, 193, 0.14)" />
            <Controls />
            <MiniMap
              nodeStrokeWidth={2}
              zoomable
              pannable
            />
          </ReactFlow>
        </div>

        {selectedNode && (
          <NodeConfigDrawer
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
            onUpdate={handleUpdateNode}
            onDelete={handleDeleteNode}
          />
        )}
      </div>
    </div>
  );
}
