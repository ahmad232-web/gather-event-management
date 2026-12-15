import bcrypt from "bcryptjs";
import User from "../models/user.js";
import Worker from "../models/worker.js";
import {
  clearAuthCookie,
  createAccessToken,
  setAuthCookie,
} from "../services/jwt-token/jwtService.js";
import {
  ensureBootstrapAdmin,
  normalizeEmail,
  publicUser,
} from "../services/userService.js";

function denyLogin(response) {
  return response.status(401).json({ error: "Email or password is incorrect." });
}

async function login(request, response) {
  const { email, password } = request.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return denyLogin(response);
  }

  const normalizedEmail = normalizeEmail(email);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword && normalizedEmail === adminEmail) {
    await ensureBootstrapAdmin(adminEmail, adminPassword);
  }

  const user = await User.findOne({ email: normalizedEmail }).select(
    "+passwordHash",
  );
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return denyLogin(response);
  }

  if (!["admin", "worker"].includes(user.role)) {
    return denyLogin(response);
  }

  if (user.role === "worker") {
    const worker = await Worker.findOne({ userId: user._id }).select(
      "id email",
    );
    if (!worker || normalizeEmail(worker.email) !== normalizeEmail(user.email)) {
      return denyLogin(response);
    }
  }

  const token = createAccessToken(user);
  setAuthCookie(response, token);
  return response.json({ user: publicUser(user), token });
}

async function logout(request, response) {
  await User.updateOne({ _id: request.user.id }, { $inc: { tokenVersion: 1 } });
  clearAuthCookie(response);
  return response.status(204).end();
}

function currentUser(request, response) {
  return response.json({ user: request.user });
}

export default { login, logout, currentUser };
