import { z } from "zod";

// Exactly 10 digits, numeric only — no letters, symbols, or spaces.
const PHONE_REGEX = /^\d{10}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each of these produces a SINGLE, field-specific issue instead of
// stacking a "required" message on top of a "format" message when the
// field is left empty.
const requiredString = (requiredMessage) =>
  z.string().superRefine((value, ctx) => {
    if (!value || !value.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: requiredMessage });
    }
  });

const nameField = () =>
  z.string().superRefine((value, ctx) => {
    if (!value || !value.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Employee name is required" });
    } else if (value.trim().length < 2) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Name must be at least 2 characters" });
    }
  });

const emailField = () =>
  z.string().superRefine((value, ctx) => {
    if (!value || !value.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Employee email is required" });
    } else if (!EMAIL_REGEX.test(value)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Enter a valid email address" });
    }
  });

const passwordField = () =>
  z.string().superRefine((value, ctx) => {
    if (!value) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Password is required" });
    } else if (value.length < 6) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Password must be at least 6 characters" });
    }
  });

const phoneField = ({ required = true } = {}) =>
  z.string().superRefine((value, ctx) => {
    if (!value) {
      if (required) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Mobile number is required" });
      }
      return;
    }
    if (!PHONE_REGEX.test(value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Mobile number must be exactly 10 digits",
      });
    }
  });

export const createEmployeeSchema = z.object({
  body: z.object({
    name: nameField(),
    email: emailField(),
    password: passwordField(),
    phone: phoneField({ required: true }),
    designation: z.string().optional(),
    department: requiredString("Department is required"),
  }),
});

export const updateEmployeeSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    email: z.string().email("Enter a valid email address").optional(),
    phone: phoneField({ required: false }).optional(),
    designation: z.string().optional(),
    department: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().min(1),
  }),
});

export const updateOwnProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, "Name must be at least 2 characters").optional(),
      email: z.string().trim().email("Enter a valid email address").optional(),
      phone: phoneField({ required: false }).optional(),
    })
    .strict("Only name, email, and mobile number can be updated on your own profile")
    .refine(
      (data) =>
        data.name !== undefined || data.email !== undefined || data.phone !== undefined,
      "At least one field is required to update your profile"
    ),
});

// Admin-only: reset an employee's password. No "old password" field —
// the whole point is that the admin can do this without knowing it.
export const resetPasswordSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    newPassword: passwordField(),
  }),
});

export const listEmployeesSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
  }),
});
