import express from "express";
import projectController from "./project.controller.js";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import validate from "../../middleware/validate.js";
import { ROLES } from "../../constants/roles.js";
import {
  createProjectSchema,
  updateProjectSchema,
  updateProgressSchema,
  listProjectsSchema,
  assignClientSchema,
  addMilestoneSchema,
  addSprintSchema,
  addTaskSchema,
  updateTaskSchema,
} from "./project.validator.js";

const router = express.Router();

router.use(authenticate);

// Employee: view only projects assigned to them
router.get(
  "/mine",
  authorize(ROLES.EMPLOYEE, ROLES.ADMIN),
  validate(listProjectsSchema),
  projectController.listMine
);

// Employee (assigned) or Admin: update progress
router.patch(
  "/:id/progress",
  authorize(ROLES.EMPLOYEE, ROLES.ADMIN),
  validate(updateProgressSchema),
  projectController.updateProgress
);

// Admin-only: full project management
router.post(
  "/",
  authorize(ROLES.ADMIN),
  validate(createProjectSchema),
  projectController.create
);

router.get(
  "/",
  authorize(ROLES.ADMIN),
  validate(listProjectsSchema),
  projectController.list
);

router.get("/:id", authorize(ROLES.ADMIN, ROLES.EMPLOYEE), projectController.getById);

router.patch(
  "/:id",
  authorize(ROLES.ADMIN),
  validate(updateProjectSchema),
  projectController.update
);

router.delete("/:id", authorize(ROLES.ADMIN), projectController.remove);

// ---------------------------------------------------------------------
// Stage 1: Client assignment (admin-only)
// ---------------------------------------------------------------------
router.patch(
  "/:id/client",
  authorize(ROLES.ADMIN),
  validate(assignClientSchema),
  projectController.assignClient
);

// ---------------------------------------------------------------------
// Stage 3: Planning hierarchy — Milestone -> Sprint -> Task
// Creation is admin-only; task status/details can also be updated by
// the employee(s) assigned to that task.
// ---------------------------------------------------------------------
router.post(
  "/:id/milestones",
  authorize(ROLES.ADMIN),
  validate(addMilestoneSchema),
  projectController.addMilestone
);

router.post(
  "/:id/milestones/:milestoneId/sprints",
  authorize(ROLES.ADMIN),
  validate(addSprintSchema),
  projectController.addSprint
);

router.post(
  "/:id/milestones/:milestoneId/sprints/:sprintId/tasks",
  authorize(ROLES.ADMIN),
  validate(addTaskSchema),
  projectController.addTask
);

router.patch(
  "/:id/milestones/:milestoneId/sprints/:sprintId/tasks/:taskId",
  authorize(ROLES.ADMIN, ROLES.EMPLOYEE),
  validate(updateTaskSchema),
  projectController.updateTask
);

export default router;
