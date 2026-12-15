import { randomUUID } from "node:crypto";
import Event from "../models/event.js";
import Task from "../models/task.js";
import Worker from "../models/worker.js";

const taskStatuses = ["PENDING", "IN_PROGRESS", "COMPLETED"];
const priorities = ["Low", "Medium", "High"];

function serviceError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function normalizeTaskStatus(status) {
  const normalized = String(status || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  if (normalized === "INPROGRESS") return "IN_PROGRESS";
  return taskStatuses.includes(normalized) ? normalized : null;
}

export function taskResponse(task) {
  const value = typeof task.toObject === "function" ? task.toObject() : task;
  return {
    ...value,
    description: value.description || value.title || "",
    status: normalizeTaskStatus(value.status) || "PENDING",
  };
}

export function workerTaskResponse(task) {
  const value = taskResponse(task);
  return {
    id: value.id,
    eventId: value.eventId,
    description: value.description,
    due: value.due,
    startTime: value.startTime ?? "",
    priority: value.priority,
    status: value.status,
  };
}

function readInput(input, existing) {
  const description =
    input.description ?? input.title ?? existing?.description ?? existing?.title;
  const eventId = input.eventId ?? existing?.eventId;
  const workerId = input.workerId ?? existing?.workerId;
  const due = input.due ?? existing?.due;
  const startTime = input.startTime ?? existing?.startTime ?? "";
  const priority = input.priority ?? existing?.priority;
  const rawStatus = input.status ?? existing?.status ?? "PENDING";
  const status = normalizeTaskStatus(rawStatus);

  if (
    typeof description !== "string" ||
    !description.trim() ||
    description.trim().length > 2000
  ) {
    throw serviceError(400, "Enter a task description of 1 to 2000 characters.");
  }
  if (typeof eventId !== "string" || !eventId.trim()) {
    throw serviceError(400, "Choose an event for this task.");
  }
  if (typeof workerId !== "string" || !workerId.trim()) {
    throw serviceError(400, "Assign this task to a worker.");
  }
  if (typeof due !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(due)) {
    throw serviceError(400, "Enter a valid task due date.");
  }
  if (
    typeof startTime !== "string" ||
    (startTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime))
  ) {
    throw serviceError(400, "Enter a valid task start time.");
  }
  if (!priorities.includes(priority)) {
    throw serviceError(400, "Choose a valid task priority.");
  }
  if (!status) {
    throw serviceError(400, "Choose a valid task status.");
  }

  return {
    description: description.trim(),
    eventId: eventId.trim(),
    workerId: workerId.trim(),
    due,
    startTime,
    priority,
    status,
  };
}

async function validateLinks({ eventId, workerId }) {
  const [event, worker] = await Promise.all([
    Event.exists({ id: eventId }),
    Worker.exists({ id: workerId }),
  ]);
  if (!event) throw serviceError(400, "The selected event does not exist.");
  if (!worker) throw serviceError(400, "The selected worker does not exist.");
}

export async function listTasks(options, workerId) {
  const result = await Task.paginate(
    workerId ? { workerId } : {},
    { ...options, sort: { due: 1 } },
  );
  result.docs = result.docs.map(workerId ? workerTaskResponse : taskResponse);
  return result;
}

export async function getTask(id, workerId) {
  const filter = workerId ? { id, workerId } : { id };
  const task = await Task.findOne(filter);
  if (!task) throw serviceError(404, "Not found.");
  return workerId ? workerTaskResponse(task) : taskResponse(task);
}

export async function saveTask(id, input) {
  const body = input || {};
  if (!body.description || !body.eventId || !body.workerId || !body.due || !body.priority) {
    throw serviceError(400, "Missing required fields.");
  }
  const existing = id ? await Task.findOne({ id }) : null;
  if (id && !existing) throw serviceError(404, "Not found.");
  const values = readInput(input || {}, existing);
  await validateLinks(values);

  const now = new Date().toISOString();
  if (existing) {
    if (
      normalizeTaskStatus(existing.status) === "COMPLETED" &&
      values.status !== "COMPLETED"
    ) {
      throw serviceError(409, "Completed tasks cannot be reopened.");
    }

    const statusFilter =
      existing.status === undefined
        ? { status: { $exists: false } }
        : { status: existing.status };
    const task = await Task.findOneAndUpdate(
      { _id: existing._id, ...statusFilter },
      {
        $set: {
          ...values,
          title: values.description,
          updatedAt: now,
        },
      },
      { new: true },
    );
    if (!task) {
      throw serviceError(
        409,
        "The task changed while it was being updated. Refresh and retry.",
      );
    }
    return taskResponse(task);
  }

  const task = await Task.create({
    id: randomUUID(),
    ...values,
    title: values.description,
    createdAt: now,
    updatedAt: now,
  });
  return workerTaskResponse(task);
}

export async function completeAssignedTask(id, workerId) {
  const existing = await Task.findOne({ id, workerId });
  if (!existing) throw serviceError(404, "Not found.");
  const currentStatus = normalizeTaskStatus(existing.status);
  if (currentStatus === "COMPLETED") {
    throw serviceError(409, "This task is already completed.");
  }
  if (!["PENDING", "IN_PROGRESS"].includes(currentStatus)) {
    throw serviceError(409, "This task cannot be completed from its current status.");
  }

  const task = await Task.findOneAndUpdate(
    {
      id,
      workerId,
      status: existing.status,
    },
    { $set: { status: "COMPLETED", updatedAt: new Date().toISOString() } },
    { new: true },
  );
  if (!task) throw serviceError(409, "This task is already completed.");
  return taskResponse(task);
}

export async function removeTask(id) {
  const task = await Task.findOneAndDelete({ id });
  if (!task) throw serviceError(404, "Not found.");
}
