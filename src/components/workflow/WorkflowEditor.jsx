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
  Undo2,
  Redo2,
  Sparkles,
  Maximize2,
  SlidersHorizontal,
  FlaskConical,
} from "lucide-react";

export function WorkflowEditor({ initialWorkflow, onSave }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialWorkflow?.title || "Untitled Automation");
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
    <div className="flex flex-col h-[calc(100vh-6.5rem)] rounded-xl border border-border bg-card overflow-hidden shadow-sm select-none">
      {/* Top Studio Control Bar */}
      <div className="flex min-h-14 flex-wrap xl:flex-nowrap items-center justify-between gap-2 border-b border-border px-3 sm:px-4 py-2 bg-muted/20 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Button
            variant="ghost"
            size="iconSm"
            onClick={() => router.push("/app/workflows")}
            className="h-8 w-8 text-muted-foreground shrink-0"
            title="Back to workflows"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent font-bold text-sm text-foreground outline-none border-b border-transparent focus:border-primary px-1.5 py-0.5 rounded transition-colors min-w-[110px] w-full max-w-[220px] truncate"
            placeholder="Workflow Name"
          />

          <Badge
            variant={isPublished ? "success" : "outline"}
            className="cursor-pointer text-[10px] select-none hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
            onClick={() => setIsPublished(!isPublished)}
            title="Click to toggle publish status"
          >
            {isPublished ? "Active" : "Draft Mode"}
          </Badge>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleValidate}
            className="h-8 px-2.5 text-xs font-mono whitespace-nowrap"
            title="Run Kahn's algorithm DAG cycle check"
          >
            Validate
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="h-8 px-2.5 text-xs gap-1.5 whitespace-nowrap"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Saved</span>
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
            className="h-8 px-2.5 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/10 font-medium whitespace-nowrap"
            title="Test Run: Validates DAG node graph without external network dispatch"
          >
            {running && runMode === "simulation" ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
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
            className="h-8 px-3 text-xs gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-xs whitespace-nowrap"
            title="Run Workflow: Explicit immediate execution with live external services"
          >
            {running && runMode === "live" ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Executing...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Run Workflow</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex flex-1 overflow-hidden relative">
        <NodePalette onAddNode={handleAddNode} />

        <div className="flex-1 h-full relative bg-grid-pattern">
          {validationResult && (
            <div className="absolute top-3 left-3 z-10 pointer-events-none">
              {validationResult.isValid ? (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-card/95 backdrop-blur-md px-3 py-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Valid Acyclic DAG</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 bg-card/95 backdrop-blur-md px-3 py-1.5 text-xs text-destructive font-medium shadow-sm max-w-md">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{validationResult.errors[0]}</span>
                </div>
              )}
            </div>
          )}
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
            <Background gap={24} size={1} color="rgba(148, 163, 184, 0.15)" />
            <Controls className="!bg-card !border !border-border !rounded-lg !shadow-xs" />
            <MiniMap
              nodeStrokeWidth={2}
              zoomable
              pannable
              className="!bg-card !border !border-border !rounded-lg !shadow-xs"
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
