import { WorkflowDefinitionSchema } from "./schema.js";

/**
 * Validates a workflow definition:
 * 1. Checks schema structure via Zod
 * 2. Checks for cycle detection (must be a Directed Acyclic Graph)
 * 3. Verifies at least one Trigger node exists
 * 4. Checks for disconnected/orphan nodes
 */
export function validateWorkflow(definition) {
  const errors = [];
  const warnings = [];

  // 1. Zod parse
  const parseResult = WorkflowDefinitionSchema.safeParse(definition);
  if (!parseResult.success) {
    return {
      isValid: false,
      errors: parseResult.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`),
      warnings: [],
    };
  }

  const { nodes, edges } = parseResult.data;

  if (nodes.length === 0) {
    return {
      isValid: false,
      errors: ["Workflow must contain at least one node."],
      warnings: [],
    };
  }

  // 2. Trigger check
  const triggerNodes = nodes.filter((n) => n.type === "trigger");
  if (triggerNodes.length === 0) {
    errors.push("Workflow must contain at least one Trigger node.");
  }

  // 3. Cycle Detection (Kahn's Algorithm)
  const nodeIds = new Set(nodes.map((n) => n.id));
  const inDegree = new Map();
  const adj = new Map();

  for (const id of nodeIds) {
    inDegree.set(id, 0);
    adj.set(id, []);
  }

  for (const edge of edges) {
    if (!nodeIds.has(edge.source)) {
      errors.push(`Edge connects non-existent source node: ${edge.source}`);
      continue;
    }
    if (!nodeIds.has(edge.target)) {
      errors.push(`Edge connects non-existent target node: ${edge.target}`);
      continue;
    }
    adj.get(edge.source).push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  }

  const queue = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) {
      queue.push(id);
    }
  }

  let visitedCount = 0;
  while (queue.length > 0) {
    const curr = queue.shift();
    visitedCount++;

    for (const neighbor of adj.get(curr) || []) {
      const newDeg = inDegree.get(neighbor) - 1;
      inDegree.set(neighbor, newDeg);
      if (newDeg === 0) {
        queue.push(neighbor);
      }
    }
  }

  if (visitedCount < nodes.length && errors.length === 0) {
    errors.push("Workflow contains a cycle or loop dependency. Workflows must be acyclic.");
  }

  // 4. Orphan check
  if (nodes.length > 1) {
    for (const node of nodes) {
      const hasIncoming = edges.some((e) => e.target === node.id);
      const hasOutgoing = edges.some((e) => e.source === node.id);
      if (!hasIncoming && !hasOutgoing) {
        warnings.push(`Node "${node.data.label}" (${node.id}) is disconnected from the workflow.`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
