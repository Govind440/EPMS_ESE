import ApiError from "../../utils/ApiError.js";
import userRepository from "../user/user.repository.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/token.js";

const authService = {
  async login({ email, password }) {
    const user = await userRepository.findByEmailWithPassword(email);

    if (!user || user.isDeleted) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    if (!user.isActive) {
      throw ApiError.forbidden("This account has been deactivated");
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const tokenPayload = {
      sub: user._id.toString(),
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Save refresh token in database
    await userRepository.updateRefreshToken(
      user._id,
      refreshToken
    );

    return {
      user: user.toSafeObject(),
      accessToken,
      refreshToken,
    };
  },

  async getCurrentUser(userId) {
    const user = await userRepository.findById(userId);

    if (!user || user.isDeleted) {
      throw ApiError.notFound("User not found");
    }

    return user.toSafeObject();
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await userRepository.findByIdWithPassword(userId);

    if (!user) {
      throw ApiError.notFound("User not found");
    }

    const isValid = await user.comparePassword(currentPassword);

    if (!isValid) {
      throw ApiError.badRequest("Current password is incorrect");
    }

    user.password = newPassword;
    await user.save();

    return {
      message: "Password updated successfully",
    };
  },

  async refreshToken(token) {
    if (!token) {
      throw ApiError.unauthorized("Refresh token is required");
    }

    let payload;

    try {
      payload = verifyRefreshToken(token);
    } catch (error) {
      throw ApiError.unauthorized("Invalid or expired refresh token");
    }

    const user = await userRepository.findByIdWithRefreshToken(payload.sub);

    if (!user) {
      throw ApiError.notFound("User not found");
    }

    // Compare refresh token with database
    if (user.refreshToken !== token) {
      throw ApiError.unauthorized("Refresh token mismatch");
    }

    const tokenPayload = {
      sub: user._id.toString(),
      role: user.role,
    };

    // Generate new tokens
    const accessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    // Save new refresh token in database
    await userRepository.updateRefreshToken(
      user._id,
      newRefreshToken
    );

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  },
};

export default authService;
