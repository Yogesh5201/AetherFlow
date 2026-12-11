import { z } from "zod";

export const NodeTypeEnum = z.enum(["trigger", "action", "logic"]);

export const TriggerSubtypeEnum = z.enum([
  "MANUAL",
  "SCHEDULED",
  "WEBHOOK",
  "FILE_UPLOAD",
]);

export const ActionSubtypeEnum = z.enum([
  "HTTP_REQUEST",
  "SEND_EMAIL",
  "TELEGRAM_MESSAGE",
  "DISCORD_MESSAGE",
  "AI_GENERATE",
  "CSV_PDF_REPORT",
  "BROWSER_ACTION",
]);

export const LogicSubtypeEnum = z.enum([
  "CONDITION",
  "FILTER",
  "DELAY",
  "LOOP",
  "TRANSFORM",
]);

export const NodeDataSchema = z.object({
  label: z.string().min(1, "Node label is required"),
  type: z.string(), // e.g. SCHEDULED, HTTP_REQUEST, etc.
  config: z.record(z.any()).default({}),
  description: z.string().optional(),
});

export const WorkflowNodeSchema = z.object({
  id: z.string(),
  type: NodeTypeEnum,
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: NodeDataSchema,
});

export const WorkflowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  animated: z.boolean().optional(),
});

export const WorkflowDefinitionSchema = z.object({
  nodes: z.array(WorkflowNodeSchema),
  edges: z.array(WorkflowEdgeSchema),
  viewport: z
    .object({
      x: z.number().default(0),
      y: z.number().default(0),
      zoom: z.number().default(1),
    })
    .optional(),
});

export const CreateWorkflowSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(100),
  description: z.string().max(500).optional(),
  triggerType: TriggerSubtypeEnum.default("MANUAL"),
  definition: WorkflowDefinitionSchema,
});
