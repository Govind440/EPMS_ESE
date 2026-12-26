import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import employeeService from "./employee.service.js";

const employeeController = {
  // Admin-only
  create: asyncHandler(async (req, res) => {
    const employee = await employeeService.createEmployee(req.body);
    return new ApiResponse(201, "Employee created successfully", {
      employee,
    }).send(res);
  }),

  // Admin-only
  list: asyncHandler(async (req, res) => {
    const { search, page, limit } = req.query;
    const result = await employeeService.listEmployees({
      search,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    return new ApiResponse(200, "Employees fetched successfully", result).send(
      res
    );
  }),

  // Admin-only
  getById: asyncHandler(async (req, res) => {
    const employee = await employeeService.getEmployeeById(req.params.id);
    return new ApiResponse(200, "Employee fetched successfully", {
      employee,
    }).send(res);
  }),

  // Admin-only
  update: asyncHandler(async (req, res) => {
    const employee = await employeeService.updateEmployee(
      req.params.id,
      req.body
    );
    return new ApiResponse(200, "Employee updated successfully", {
      employee,
    }).send(res);
  }),

  // Admin-only
  remove: asyncHandler(async (req, res) => {
    const result = await employeeService.deleteEmployee(req.params.id);
    return new ApiResponse(200, result.message).send(res);
  }),

  // Employee (self)
  updateOwnProfile: asyncHandler(async (req, res) => {
    const user = await employeeService.updateOwnProfile(
      req.user.id,
      req.body
    );
    return new ApiResponse(200, "Profile updated successfully", { user }).send(
      res
    );
  }),

  // Admin-only: reset an employee's password without needing the old one.
  resetPassword: asyncHandler(async (req, res) => {
    const result = await employeeService.resetPassword(
      req.params.id,
      req.body.newPassword
    );
    return new ApiResponse(200, result.message).send(res);
  }),
};

export default employeeController;
