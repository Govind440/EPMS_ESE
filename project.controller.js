import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import projectService from "./project.service.js";

const projectController = {
  // Admin-only
  create: asyncHandler(async (req, res) => {
    const project = await projectService.createProject(req.body, req.user.id);
    return new ApiResponse(201, "Project created successfully", {
      project,
    }).send(res);
  }),

  // Admin: all projects. Employee: only their own (handled by route split)
  list: asyncHandler(async (req, res) => {
    const { stage, status, priority, search, sortBy, sortOrder, page, limit } =
      req.query;
    const result = await projectService.listProjects({
      stage,
      status,
      priority,
      search,
      sortBy,
      sortOrder,
      page,
      limit,
    });
    return new ApiResponse(200, "Projects fetched successfully", result).send(
      res
    );
  }),

  listMine: asyncHandler(async (req, res) => {
    const { stage, status, priority, search, sortBy, sortOrder, page, limit } =
      req.query;
    const result = await projectService.listMyProjects(req.user.id, {
      stage,
      status,
      priority,
      search,
      sortBy,
      sortOrder,
      page,
      limit,
    });
    return new ApiResponse(
      200,
      "Assigned projects fetched successfully",
      result
    ).send(res);
  }),

  getById: asyncHandler(async (req, res) => {
    const project = await projectService.getProjectById(req.params.id);
    return new ApiResponse(200, "Project fetched successfully", {
      project,
    }).send(res);
  }),

  // Admin-only
  update: asyncHandler(async (req, res) => {
    const project = await projectService.updateProject(
      req.params.id,
      req.body
    );
    return new ApiResponse(200, "Project updated successfully", {
      project,
    }).send(res);
  }),

  // Admin or assigned employee
  updateProgress: asyncHandler(async (req, res) => {
    const project = await projectService.updateProgress(
      req.params.id,
      req.user.id,
      req.user.role,
      req.body.progress
    );
    return new ApiResponse(200, "Progress updated successfully", {
      project,
    }).send(res);
  }),

  // Admin-only
  remove: asyncHandler(async (req, res) => {
    const result = await projectService.deleteProject(req.params.id);
    return new ApiResponse(200, result.message).send(res);
  }),

  // -------------------------------------------------------------------
  // Stage 1: Client assignment (admin-only)
  // -------------------------------------------------------------------
  assignClient: asyncHandler(async (req, res) => {
    const project = await projectService.assignClient(
      req.params.id,
      req.body.client
    );
    return new ApiResponse(200, "Client assigned successfully", {
      project,
    }).send(res);
  }),

  // -------------------------------------------------------------------
  // Stage 3: Planning hierarchy (admin-only for creation)
  // -------------------------------------------------------------------
  addMilestone: asyncHandler(async (req, res) => {
    const project = await projectService.addMilestone(req.params.id, req.body);
    return new ApiResponse(201, "Milestone created successfully", {
      project,
    }).send(res);
  }),

  addSprint: asyncHandler(async (req, res) => {
    const project = await projectService.addSprint(
      req.params.id,
      req.params.milestoneId,
      req.body
    );
    return new ApiResponse(201, "Sprint created successfully", {
      project,
    }).send(res);
  }),

  addTask: asyncHandler(async (req, res) => {
    const project = await projectService.addTask(
      req.params.id,
      req.params.milestoneId,
      req.params.sprintId,
      req.body
    );
    return new ApiResponse(201, "Task created successfully", {
      project,
    }).send(res);
  }),

  // Admin, or an employee assigned to the task (e.g. to update status)
  updateTask: asyncHandler(async (req, res) => {
    const project = await projectService.updateTask(
      req.params.id,
      req.params.milestoneId,
      req.params.sprintId,
      req.params.taskId,
      req.body,
      req.user.id,
      req.user.role
    );
    return new ApiResponse(200, "Task updated successfully", {
      project,
    }).send(res);
  }),
};

export default projectController;
