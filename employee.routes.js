import express from "express";
import employeeController from "./employee.controller.js";
import authenticate from "../../middleware/authenticate.js";
import authorize from "../../middleware/authorize.js";
import validate from "../../middleware/validate.js";
import { ROLES } from "../../constants/roles.js";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  updateOwnProfileSchema,
  resetPasswordSchema,
  listEmployeesSchema,
} from "./employee.validator.js";

const router = express.Router();

router.use(authenticate);

// Employee self-service (must be declared before "/:id" admin routes)
router.patch(
  "/me/profile",
  authorize(ROLES.EMPLOYEE, ROLES.ADMIN),
  validate(updateOwnProfileSchema),
  employeeController.updateOwnProfile
);

// Admin-only employee management
router.post(
  "/",
  authorize(ROLES.ADMIN),
  validate(createEmployeeSchema),
  employeeController.create
);

router.get(
  "/",
  authorize(ROLES.ADMIN),
  validate(listEmployeesSchema),
  employeeController.list
);

router.get("/:id", authorize(ROLES.ADMIN), employeeController.getById);

router.patch(
  "/:id",
  authorize(ROLES.ADMIN),
  validate(updateEmployeeSchema),
  employeeController.update
);

// Admin-only: reset an employee's password without needing the old one.
router.patch(
  "/:id/reset-password",
  authorize(ROLES.ADMIN),
  validate(resetPasswordSchema),
  employeeController.resetPassword
);

router.delete("/:id", authorize(ROLES.ADMIN), employeeController.remove);

export default router;
