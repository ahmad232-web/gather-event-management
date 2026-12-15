import bcrypt from "bcryptjs";
import User from "../models/user.js";

const passwordRounds = 12;

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function validateAccountInput({ name, email, password }) {
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return "Enter a name between 1 and 100 characters.";
  }

  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return "Enter a valid email address.";
  }

  if (
    typeof password !== "string" ||
    password.length < 6 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return "Password must be at least 6 characters and no more than 72 bytes.";
  }

  return null;
}

export function hashPassword(password) {
  return bcrypt.hash(password, passwordRounds);
}

export async function createUser({ name, email, password, role = "worker" }) {
  const passwordHash = await hashPassword(password);
  return User.create({
    name: name.trim(),
    email: normalizeEmail(email),
    passwordHash,
    role,
  });
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function ensureBootstrapAdmin(email, password) {
  if (!email || !password) return;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    if (existingUser.role !== "admin") {
      throw new Error("ADMIN_EMAIL is already used by a non-admin account.");
    }
    return;
  }

  await createUser({ name: "Admin", email, password, role: "admin" });
}
