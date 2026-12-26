import ApiError from "../../utils/ApiError.js";
import userRepository from "../user/user.repository.js";
import { ROLES } from "../../constants/roles.js";

// Employees can only update phone through self-service profile edits.
const EMPLOYEE_SELF_EDITABLE_FIELDS = ["phone"];

const employeeService = {
  async createEmployee(payload) {
    const existing = await userRepository.findByEmail(payload.email);

    if (existing) {
      throw ApiError.conflict("An account with this email already exists");
    }

    // `payload.password` is hashed automatically by the User model's
    // pre-save hook.
    const employee = await userRepository.create({
      ...payload,
      role: ROLES.EMPLOYEE,
    });

    return employee.toSafeObject();
  },

  async listEmployees({ search, page = 1, limit = 20 }) {
    const [employees, total] = await userRepository.findAllEmployees({
      search,
      page,
      limit,
    });

    return {
      employees: employees.map((e) => e.toSafeObject()),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  async getEmployeeById(id) {
    const employee = await userRepository.findById(id);

    if (!employee || employee.role !== ROLES.EMPLOYEE || employee.isDeleted) {
      throw ApiError.notFound("Employee not found");
    }

    return employee.toSafeObject();
  },

  async updateEmployee(id, payload) {
    const employee = await userRepository.findById(id);

    if (!employee || employee.role !== ROLES.EMPLOYEE || employee.isDeleted) {
      throw ApiError.notFound("Employee not found");
    }

    if (payload.email && payload.email !== employee.email) {
      const existing = await userRepository.findByEmail(payload.email);
      if (existing) {
        throw ApiError.conflict("This email is already in use");
      }
    }

    const updated = await userRepository.updateById(id, payload);
    return updated.toSafeObject();
  },

  async deleteEmployee(id) {
    const employee = await userRepository.findById(id);

    if (!employee || employee.role !== ROLES.EMPLOYEE || employee.isDeleted) {
      throw ApiError.notFound("Employee not found");
    }

    // Soft delete: the employee record stays in the database but is
    // hidden from listings/lookups and can no longer authenticate.
    await userRepository.softDeleteById(id);
    return { message: "Employee removed successfully" };
  },

  async updateOwnProfile(userId, payload) {
    const user = await userRepository.findById(userId);
    if (!user || user.isDeleted) {
      throw ApiError.notFound("User not found");
    }

    const isAdmin = user.role === ROLES.ADMIN;
    const updateData = {};

    if (isAdmin) {
      if (payload.name !== undefined) {
        updateData.name = payload.name;
      }

      if (payload.email !== undefined) {
        const normalizedEmail = payload.email.toLowerCase();
        if (normalizedEmail !== user.email) {
          const existing = await userRepository.findByEmail(normalizedEmail);
          if (existing && existing._id.toString() !== userId) {
            throw ApiError.conflict("This email is already in use");
          }
        }
        updateData.email = normalizedEmail;
      }

      if (payload.phone !== undefined) {
        updateData.phone = payload.phone;
      }
    } else {
      const attemptedRestrictedFields = Object.keys(payload).filter(
        (key) => !EMPLOYEE_SELF_EDITABLE_FIELDS.includes(key)
      );

      if (attemptedRestrictedFields.length > 0) {
        throw ApiError.badRequest(
          "You can only update your mobile number. Name and email cannot be changed."
        );
      }

      if (payload.phone !== undefined) {
        updateData.phone = payload.phone;
      }
    }

    const updated = await userRepository.updateById(userId, updateData);

    if (!updated) {
      throw ApiError.notFound("User not found");
    }

    return updated.toSafeObject();
  },

  // Admin-only: reset an employee's password to a new value WITHOUT
  // needing (or asking for) their current/old password. The new
  // password is bcrypt-hashed by the User model's pre-save hook, same
  // as on signup.
  async resetPassword(id, newPassword) {
    const employee = await userRepository.findById(id);

    if (!employee || employee.role !== ROLES.EMPLOYEE || employee.isDeleted) {
      throw ApiError.notFound("Employee not found");
    }

    const updated = await userRepository.resetPassword(id, newPassword);

    if (!updated) {
      throw ApiError.notFound("Employee not found");
    }

    return { message: "Password reset successfully" };
  },
};

export default employeeService;
