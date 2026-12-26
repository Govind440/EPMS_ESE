import mongoose from "mongoose";
import { PROJECT_STAGES, PROJECT_STATUSES } from "../../constants/project.js";
import { TASK_PRIORITIES, TASK_STATUSES } from "../../constants/planning.js";

// ---------------------------------------------------------------------------
// Planning hierarchy: Project -> Milestone -> Sprint -> Task
// ---------------------------------------------------------------------------

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITIES),
      default: TASK_PRIORITIES.MEDIUM,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUSES),
      default: TASK_STATUSES.TODO,
    },
    tags: [{ type: String, trim: true }],
    estimatedEffort: { type: String, default: "", trim: true },
    startDate: { type: Date },
    dueDate: { type: Date },
  },
  { timestamps: true }
);

const sprintSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    requirement: { type: String, default: "", trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    assignedTo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    tasks: [taskSchema],
  },
  { timestamps: true }
);

const milestoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    isCompleted: { type: Boolean, default: false },
    sprints: [sprintSchema],
  },
  { timestamps: true }
);

// ---------------------------------------------------------------------------
// Client assignment (Stage 1). A project may or may not have a client
// assigned yet, so the whole sub-document is optional/nullable.
// ---------------------------------------------------------------------------

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    company: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    projectCode: {
      type: String,
      required: true,
      unique: true,
    },
    projectName: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
    },
    industry: { type: String, default: "", trim: true },
    service: { type: String, default: "", trim: true },
    projectType: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },

    startDate: { type: Date },
    endDate: { type: Date },

    // Optional client assignment. Null/absent means no client has been
    // assigned to this project yet (Stage 1 requirement).
    client: { type: clientSchema, default: null },

    pointOfContact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    projectManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    teamMembers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    stage: {
      type: String,
      enum: Object.values(PROJECT_STAGES),
      default: PROJECT_STAGES.PLANNING,
    },
    status: {
      type: String,
      enum: Object.values(PROJECT_STATUSES),
      default: PROJECT_STATUSES.NONE,
    },
    priority: { type: String, default: "" },
    progress: { type: Number, min: 0, max: 100, default: 0 },

    milestones: [milestoneSchema],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Soft-delete flags. A "deleted" project is hidden from the
    // frontend/listings but the record is retained in the database.
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

projectSchema.index({ projectName: "text", description: "text" });
projectSchema.index({ isDeleted: 1 });

export default mongoose.model("Project", projectSchema);
