import ApiError from "../../utils/ApiError.js";
import projectRepository from "./project.repository.js";
import { PROJECT_STAGES } from "../../constants/project.js";

function generateProjectCode() {
  return `P-${Math.floor(Math.random() * 900 + 100)}`;
}

// Small helper: locate a milestone/sprint on a raw (unpopulated) project
// document, throwing a consistent 404 if either is missing.
function findMilestone(project, milestoneId) {
  const milestone = project.milestones.id(milestoneId);
  if (!milestone) {
    throw ApiError.notFound("Milestone not found");
  }
  return milestone;
}

function findSprint(milestone, sprintId) {
  const sprint = milestone.sprints.id(sprintId);
  if (!sprint) {
    throw ApiError.notFound("Sprint not found");
  }
  return sprint;
}

const projectService = {
  async createProject(payload, createdBy) {
    const { milestone, ...rest } = payload;

    const project = await projectRepository.create({
      ...rest,
      projectCode: generateProjectCode(),
      stage: PROJECT_STAGES.PLANNING,
      progress: 0,
      milestones: milestone ? [milestone] : [],
      createdBy,
    });

    return projectRepository.findById(project._id);
  },

  async listProjects({
    stage,
    status,
    priority,
    search,
    sortBy,
    sortOrder,
    page = 1,
    limit = 20,
  }) {
    const [projects, total] = await projectRepository.findAll({
      stage,
      status,
      priority,
      search,
      sortBy,
      sortOrder,
      page,
      limit,
    });

    return {
      projects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  async listMyProjects(
    userId,
    { stage, status, priority, search, sortBy, sortOrder, page = 1, limit = 20 }
  ) {
    const [projects, total] = await projectRepository.findByMember(userId, {
      stage,
      status,
      priority,
      search,
      sortBy,
      sortOrder,
      page,
      limit,
    });

    return {
      projects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  async getProjectById(id) {
    const project = await projectRepository.findById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    return project;
  },

  async updateProject(id, payload) {
    const project = await projectRepository.updateById(id, payload);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    return project;
  },

  async updateProgress(id, userId, userRole, progress) {
    const project = await projectRepository.findById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const isMember =
      project.teamMembers.some((m) => m._id.toString() === userId) ||
      project.projectManager?._id?.toString() === userId;

    if (userRole !== "ADMIN" && !isMember) {
      throw ApiError.forbidden(
        "You do not have permission to update this project"
      );
    }

    const stage =
      progress >= 100
        ? PROJECT_STAGES.COMPLETED
        : progress > 0
        ? PROJECT_STAGES.EXECUTION
        : project.stage;

    return projectRepository.updateById(id, { progress, stage });
  },

  async deleteProject(id) {
    // Soft delete: the project record stays in the database but is
    // hidden from listings/lookups going forward.
    const project = await projectRepository.softDeleteById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    return { message: "Project deleted successfully" };
  },

  // -------------------------------------------------------------------
  // Stage 1: Client assignment. `client` may be `null` to unassign, or
  // an object ({ name, email, company }) to assign/replace the client.
  // -------------------------------------------------------------------
  async assignClient(id, client) {
    const project = await projectRepository.updateById(id, {
      client: client || null,
    });

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    return project;
  },

  // -------------------------------------------------------------------
  // Stage 3: Planning hierarchy (Milestone -> Sprint -> Task)
  // -------------------------------------------------------------------
  async addMilestone(id, { name, description }) {
    const project = await projectRepository.findRawById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    project.milestones.push({ name, description: description || "" });
    await project.save();

    return projectRepository.findById(id);
  },

  async addSprint(id, milestoneId, sprintPayload) {
    const project = await projectRepository.findRawById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const milestone = findMilestone(project, milestoneId);

    milestone.sprints.push({
      name: sprintPayload.name,
      requirement: sprintPayload.requirement || "",
      startDate: sprintPayload.startDate || undefined,
      endDate: sprintPayload.endDate || undefined,
      assignedTo: sprintPayload.assignedTo || [],
    });

    await project.save();

    return projectRepository.findById(id);
  },

  async addTask(id, milestoneId, sprintId, taskPayload) {
    const project = await projectRepository.findRawById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const milestone = findMilestone(project, milestoneId);
    const sprint = findSprint(milestone, sprintId);

    sprint.tasks.push({
      title: taskPayload.title,
      description: taskPayload.description || "",
      assignedTo: taskPayload.assignedTo || [],
      priority: taskPayload.priority || undefined,
      status: taskPayload.status || undefined,
      estimatedEffort: taskPayload.estimatedEffort || "",
      tags: taskPayload.tags || [],
      startDate: taskPayload.startDate || undefined,
      dueDate: taskPayload.dueDate || undefined,
    });

    await project.save();

    return projectRepository.findById(id);
  },

  async updateTask(id, milestoneId, sprintId, taskId, updates, userId, userRole) {
    const project = await projectRepository.findRawById(id);

    if (!project) {
      throw ApiError.notFound("Project not found");
    }

    const milestone = findMilestone(project, milestoneId);
    const sprint = findSprint(milestone, sprintId);
    const task = sprint.tasks.id(taskId);

    if (!task) {
      throw ApiError.notFound("Task not found");
    }

    const isAssignee = task.assignedTo.some((a) => a.toString() === userId);

    if (userRole !== "ADMIN" && !isAssignee) {
      throw ApiError.forbidden(
        "You do not have permission to update this task"
      );
    }

    Object.assign(task, updates);
    await project.save();

    return projectRepository.findById(id);
  },
};

export default projectService;
