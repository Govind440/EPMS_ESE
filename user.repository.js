import User from "./user.model.js";

const userRepository = {
  findById: (id) => User.findById(id),

  findByIdWithPassword: (id) =>
    User.findById(id).select("+password"),

  findByEmail: (email) =>
    User.findOne({ email: email.toLowerCase() }),

  findByEmailWithPassword: (email) =>
    User.findOne({ email: email.toLowerCase() }).select("+password"),

  create: (data) => User.create(data),

  countByRole: (role) => User.countDocuments({ role }),

  findAllEmployees: ({ search, page = 1, limit = 20 } = {}) => {
    const filter = { role: "EMPLOYEE", isDeleted: { $ne: true } };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    return Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);
  },

  updateById: (id, data) =>
    User.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }),

  // Admin-only password reset. Loads the document and calls save()
  // (rather than findByIdAndUpdate) so the model's pre("save") hook
  // runs and the new password is bcrypt-hashed, exactly like it is on
  // signup/self-service changes. The admin never needs — and this
  // method never asks for — the employee's current/old password.
  resetPassword: async (id, newPassword) => {
    const user = await User.findById(id);
    if (!user) return null;
    user.password = newPassword;
    await user.save();
    return user;
  },

  // Hard delete retained for completeness, but soft delete is what the
  // application actually uses. Kept in case a future admin "purge" tool
  // needs it — not called anywhere in current flows.
  deleteById: (id) => User.findByIdAndDelete(id),

  // Soft delete: mark the record as deleted instead of removing it.
  // The employee disappears from listings/lookups but the row survives
  // in the database for audit/history purposes.
  softDeleteById: (id) =>
    User.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    ),

  setActive: (id, isActive) =>
    User.findByIdAndUpdate(id, { isActive }, { new: true }),

  // Save refresh token
  updateRefreshToken: (userId, refreshToken) =>
    User.findByIdAndUpdate(
      userId,
      { refreshToken },
      { new: true }
    ),

  // Get user with refresh token
  findByIdWithRefreshToken: (id) =>
    User.findById(id).select("+refreshToken"),
};

export default userRepository;
