import { z } from "zod";

const requiredString = (message) =>
  z.string().superRefine((value, ctx) => {
    if (!value || !value.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    }
  });

const milestoneInput = z.object({
  name: requiredString("Milestone name is required"),
  description: requiredString("Milestone description is required"),
});

// At least one employee must be assigned to the project (multi-select).
const teamMembersRequired = z
  .array(z.string().min(1))
  .superRefine((value, ctx) => {
    if (!value || value.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one employee must be assigned",
      });
    }
  });

export const createProjectSchema = z.object({
  body: z.object({
    projectName: z.string().superRefine((value, ctx) => {
      if (!value || !value.trim()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Project name is required" });
      } else if (value.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Project name must be at least 2 characters",
        });
      }
    }),
    industry: requiredString("Industry is required"),
    service: requiredString("Service is required"),
    projectType: requiredString("Project type is required"),
    description: requiredString("Description is required"),
    startDate: requiredString("Start date is required"),
    endDate: requiredString("Target delivery date is required"),
    pointOfContact: requiredString("Point of contact is required"),
    projectManager: requiredString("Project manager is required"),
    teamMembers: teamMembersRequired,
    milestone: milestoneInput,
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    projectName: z.string().min(2, "Project name must be at least 2 characters").optional(),
    industry: z.string().optional(),
    service: z.string().optional(),
    projectType: z.string().optional(),
    description: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    pointOfContact: z.string().optional(),
    projectManager: z.string().optional(),
    teamMembers: z
      .array(z.string().min(1))
      .min(1, "At least one employee must be assigned")
      .optional(),
    stage: z.string().optional(),
    status: z.string().optional(),
    priority: z.string().optional(),
    progress: z.number().min(0).max(100).optional(),
    milestones: z
      .array(
        z.object({
          name: z.string().min(1, "Milestone name is required"),
          description: z.string().min(1, "Milestone description is required"),
        })
      )
      .optional(),
  }),
});

export const updateProgressSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    progress: z
      .number({ invalid_type_error: "Progress must be a number" })
      .min(0, "Progress cannot be less than 0")
      .max(100, "Progress cannot be more than 100"),
  }),
});

export const listProjectsSchema = z.object({
  query: z.object({
    stage: z.string().optional(),
    status: z.string().optional(),
    priority: z.string().optional(),
    search: z.string().optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
  }),
});

// ---------------------------------------------------------------------
// Stage 1: Client assignment. `client: null` unassigns the client; an
// object assigns/replaces it. Company/email are optional free text.
// ---------------------------------------------------------------------
export const assignClientSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    client: z
      .union([
        z.object({
          name: requiredString("Client name is required"),
          email: z.string().optional(),
          company: z.string().optional(),
        }),
        z.null(),
      ])
      .nullable(),
  }),
});

// ---------------------------------------------------------------------
// Stage 3: Planning hierarchy — Milestone -> Sprint -> Task
// ---------------------------------------------------------------------
export const addMilestoneSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    name: requiredString("Milestone name is required"),
    description: z.string().optional(),
  }),
});

export const addSprintSchema = z.object({
  params: z.object({
    id: z.string().min(1),
    milestoneId: z.string().min(1),
  }),
  body: z.object({
    name: requiredString("Sprint name is required"),
    requirement: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    assignedTo: z.array(z.string().min(1)).optional(),
  }),
});

const TASK_PRIORITY_VALUES = ["Low", "Medium", "High", "Critical"];
const TASK_STATUS_VALUES = ["To Do", "In Progress", "Approval Pending", "Done"];

export const addTaskSchema = z.object({
  params: z.object({
    id: z.string().min(1),
    milestoneId: z.string().min(1),
    sprintId: z.string().min(1),
  }),
  body: z.object({
    title: requiredString("Task name is required"),
    description: z.string().optional(),
    startDate: z.string().optional(),
    dueDate: z.string().optional(),
    assignedTo: z.array(z.string().min(1)).optional(),
    priority: z.enum(TASK_PRIORITY_VALUES).optional(),
    status: z.enum(TASK_STATUS_VALUES).optional(),
    estimatedEffort: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string().min(1),
    milestoneId: z.string().min(1),
    sprintId: z.string().min(1),
    taskId: z.string().min(1),
  }),
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.enum(TASK_STATUS_VALUES).optional(),
    priority: z.enum(TASK_PRIORITY_VALUES).optional(),
    startDate: z.string().optional(),
    dueDate: z.string().optional(),
    assignedTo: z.array(z.string().min(1)).optional(),
    estimatedEffort: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});
