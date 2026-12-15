import { randomUUID } from "node:crypto";
import User from "../models/user.js";
import Worker from "../models/worker.js";
import Task from "../models/task.js";
import {
  createUser,
  hashPassword,
  normalizeEmail,
} from "./userService.js";

function serviceError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validateWorkerInput({ name, email, phone, label, password }) {
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    throw serviceError(400, "Enter a name between 1 and 100 characters.");
  }
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw serviceError(400, "Enter a valid email address.");
  }
  if (typeof phone !== "string" || !phone.trim() || phone.trim().length > 40) {
    throw serviceError(400, "Enter a phone number of 1 to 40 characters.");
  }
  if (
    label !== undefined &&
    (typeof label !== "string" || label.trim().length > 80)
  ) {
    throw serviceError(400, "Worker label must be 80 characters or fewer.");
  }
  if (
    password !== undefined &&
    password !== "" &&
    (typeof password !== "string" ||
      password.length < 6 ||
      Buffer.byteLength(password, "utf8") > 72)
  ) {
    throw serviceError(
      400,
      "Password must be at least 6 characters and no more than 72 bytes.",
    );
  }
}

function publicWorker(worker) {
  return {
    id: worker.id,
    name: worker.name,
    email: worker.email,
    phone: worker.phone,
    label: worker.label || "",
    hasLogin: Boolean(worker.userId),
    createdAt: worker.createdAt,
    updatedAt: worker.updatedAt,
  };
}

async function findLinkableUser(email) {
  const user = await User.findOne({ email }).select("_id role email");
  if (!user) return null;
  if (user.role !== "worker") {
    throw serviceError(409, "This email belongs to a non-worker account.");
  }

  const linkedWorker = await Worker.exists({ userId: user._id });
  if (linkedWorker) {
    throw serviceError(409, "This worker account is already linked.");
  }
  return user;
}

export async function listWorkers(options) {
  const result = await Worker.paginate(
    {},
    {
      ...options,
      sort: { name: 1 },
      select: "id name email phone label userId createdAt updatedAt",
    },
  );
  result.docs = result.docs.map(publicWorker);
  return result;
}

export async function getWorker(id) {
  const worker = await Worker.findOne({ id }).select(
    "id name email phone label userId createdAt updatedAt",
  );
  if (!worker) throw serviceError(404, "Not found.");
  return publicWorker(worker);
}

export async function saveWorker(id, input) {
  const body = input || {};
  if(!body.name || !body.email || !body.phone) {
    throw serviceError(400, "Missing required fields.");
  }
  const { name, email: suppliedEmail, phone, label, password } = input || {};
  validateWorkerInput({ name, email: suppliedEmail, phone, label, password });

  const email = normalizeEmail(suppliedEmail);
  const existingWorker = id
    ? await Worker.findOne({ id })
    : null;
  if (id && !existingWorker) throw serviceError(404, "Not found.");

  const duplicateQuery = { email };
  if (id) {
    duplicateQuery.id = { $ne: id };
}

  if (await Worker.exists(duplicateQuery)) {
    throw serviceError(409, "A worker with this email already exists.");
}

  let linkedUser = existingWorker?.userId
    ? await User.findById(existingWorker.userId)
    : await findLinkableUser(email);
  if (existingWorker?.userId && !linkedUser) {
    throw serviceError(409, "The linked worker login account no longer exists.");
  }
  if (linkedUser && linkedUser.role !== "worker") {
    throw serviceError(409, "This email belongs to a non-worker account.");
  }
  let createdUser = false;
  if (!linkedUser && password) {
    linkedUser = await createUser({
      name: name.trim(),
      email,
      password,
      role: "worker",
    });
    createdUser = true;
  }

  let linkedUserChanged = false;
  if (linkedUser && normalizeEmail(linkedUser.email) !== email) {
    const userWithEmail = await User.findOne({ email });
    if (userWithEmail && String(userWithEmail._id) !== String(linkedUser._id)) {
      throw serviceError(409, "This email belongs to another account.");
    }
    linkedUser.email = email;
    linkedUserChanged = true;
  }
  if (linkedUser && password && !createdUser) {
    linkedUser.passwordHash = await hashPassword(password);
    linkedUser.tokenVersion =
      (Number.isInteger(linkedUser.tokenVersion) ? linkedUser.tokenVersion : 0) +
      1;
    linkedUserChanged = true;
  }
  if (linkedUserChanged) {
    await linkedUser.save();
  }

  const values = {
    name: name.trim(),
    email,
    phone: phone.trim(),
    label: (label ?? existingWorker?.label ?? "").trim(),
    ...(linkedUser ? { userId: linkedUser._id } : {}),
    updatedAt: new Date(),
  };

  if (existingWorker) {
    Object.assign(existingWorker, values);
    await existingWorker.save();
    return publicWorker(existingWorker);
  }

  const worker = await Worker.create({
    id: randomUUID(),
    ...values,
    createdAt: new Date(),
  });
  return publicWorker(worker);
}

export async function removeWorker(id) {
  const worker = await Worker.findOne({ id });
  if (!worker) throw serviceError(404, "Not found.");
  if (await Task.exists({ workerId: id })) {
    throw serviceError(409, "Reassign this worker's tasks before deleting the worker.");
  }
  if (worker.userId) {
    await User.findByIdAndDelete(worker.userId);
  }
  await worker.deleteOne();
}
