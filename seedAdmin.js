import env from "../config/env.js";
import { ROLES } from "../constants/roles.js";
import userRepository from "../modules/user/user.repository.js";

/**
 * Ensures exactly one admin account exists.
 * Safe to run on every server startup - it is a no-op once an admin
 * has already been created.
 */
async function seedAdmin() {
  const existingAdminCount = await userRepository.countByRole(ROLES.ADMIN);

  if (existingAdminCount > 0) {
    console.log("[seed] Admin already exists, skipping seed.");
    return;
  }

  await userRepository.create({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD, // hashed automatically by the User model
    role: ROLES.ADMIN,
    designation: "Administrator",
  });

  console.log(`[seed] Default admin created -> ${env.ADMIN_EMAIL}`);
}

export default seedAdmin;
