import express from "express";

import authRoutes from "../modules/auth/auth.routes.js";
import employeeRoutes from "../modules/employee/employee.routes.js";
import projectRoutes from "../modules/project/project.routes.js";
import dashboardRoutes from "../modules/dashboard/dashboard.routes.js";

const router = express.Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));

router.use("/auth", authRoutes);
router.use("/employees", employeeRoutes);
router.use("/projects", projectRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
