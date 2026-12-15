import "dotenv/config";
import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error(
    "JWT_SECRET must be set in .env to a random value of at least 32 characters.",
  );
}

export const tokenLifetimeSeconds = 100000 * 60;
export const authCookieName = "gather_session";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api",
};

export function createAccessToken(user) {
  return jwt.sign(
    {
      role: user.role,
      tokenVersion: Number.isInteger(user.tokenVersion) ? user.tokenVersion : 0,
    },
    jwtSecret,
    {
      algorithm: "HS256",
      subject: user.id,
      expiresIn: `${tokenLifetimeSeconds}s`,
    },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
}

export function setAuthCookie(response, token) {
  response.cookie(authCookieName, token, {
    ...cookieOptions,
    maxAge: tokenLifetimeSeconds * 1000,
  });
}

export function clearAuthCookie(response) {
  response.clearCookie(authCookieName, cookieOptions);
}
