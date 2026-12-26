import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import {
  verifyAccessToken,
  verifyRefreshToken,
  generateAccessToken,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  getAccessTokenCookieOptions,
} from "../utils/token.js";
import userRepository from "../modules/user/user.repository.js";

/**
 * Verifies the access token cookie. If it is missing/expired but a
 * valid refresh token cookie is present, silently issues a new access
 * token (refresh-token rotation strategy) so the user isn't logged
 * out on every 15-minute window.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const accessToken = req.cookies?.[ACCESS_TOKEN_COOKIE];
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

  if (!accessToken && !refreshToken) {
    throw ApiError.unauthorized("Authentication required. Please log in.");
  }

  let payload;

  try {
    payload = verifyAccessToken(accessToken);
  } catch (err) {
    if (!refreshToken) {
      throw ApiError.unauthorized("Session expired. Please log in again.");
    }

    try {
      const refreshPayload = verifyRefreshToken(refreshToken);
      const newAccessToken = generateAccessToken({
        sub: refreshPayload.sub,
        role: refreshPayload.role,
      });

      res.cookie(ACCESS_TOKEN_COOKIE, newAccessToken, getAccessTokenCookieOptions());

      payload = { sub: refreshPayload.sub, role: refreshPayload.role };
    } catch (refreshErr) {
      throw ApiError.unauthorized("Session expired. Please log in again.");
    }
  }

  const user = await userRepository.findById(payload.sub);

  if (!user || !user.isActive || user.isDeleted) {
    throw ApiError.unauthorized("Account is inactive or no longer exists.");
  }

  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };

  next();
});

export default authenticate;
