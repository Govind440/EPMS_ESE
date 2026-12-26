import projectRepository from "../project/project.repository.js";
import userRepository from "../user/user.repository.js";
import { PROJECT_STAGES } from "../../constants/project.js";

const dashboardService = {
  async getAdminSummary() {
    const [totalProjects, stageCounts, totalEmployees] = await Promise.all([
      projectRepository.countDocuments(),
      projectRepository.countByStage(),
      userRepository.countByRole("EMPLOYEE"),
    ]);

    return {
      totalProjects,
      totalEmployees,
      byStage: {
        [PROJECT_STAGES.PLANNING]: stageCounts[PROJECT_STAGES.PLANNING] || 0,
        [PROJECT_STAGES.EXECUTION]: stageCounts[PROJECT_STAGES.EXECUTION] || 0,
        [PROJECT_STAGES.ON_HOLD]: stageCounts[PROJECT_STAGES.ON_HOLD] || 0,
        [PROJECT_STAGES.COMPLETED]: stageCounts[PROJECT_STAGES.COMPLETED] || 0,
      },
    };
  },

  async getEmployeeSummary(userId) {
    const [projects, total] = await projectRepository.findByMember(userId, {
      page: 1,
      limit: 1000,
    });

    const byStage = projects.reduce((acc, p) => {
      acc[p.stage] = (acc[p.stage] || 0) + 1;
      return acc;
    }, {});

    return {
      totalAssignedProjects: total,
      byStage,
    };
  },
};

export default dashboardService;
