import { randomUUID } from "node:crypto";
import Booking from "../models/booking.js";
import Client from "../models/client.js";
import Event from "../models/event.js";
import Task from "../models/task.js";

function serviceError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function isValidString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateEvent(payload) {
  if (
    !isValidString(payload.name) ||
    !isValidString(payload.clientId) ||
    !isValidString(payload.date) ||
    !isValidString(payload.time) ||
    !isValidString(payload.venue)
  ) {
    throw serviceError(400, "Please provide all required event details.");
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(payload.date) ||
    new Date(payload.date).toISOString().slice(0, 10) !== payload.date
  ) {
    throw serviceError(400, "Please provide a valid event date.");
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(payload.time)) {
    throw serviceError(400, "Please provide a valid event time.");
  }
}

function eventPayload(payload) {
  return {
    name: payload.name.trim(),
    clientId: payload.clientId.trim(),
    date: payload.date,
    time: payload.time,
    venue: payload.venue.trim(),
  };
}

export async function listEvents(options, workerId) {
  const filter = workerId
    ? { id: { $in: await Task.distinct("eventId", { workerId }) } }
    : {};

  const events = await Event.paginate(filter, {
    ...options,
    sort: { date: 1 },
    ...(workerId ? { select: "id name date time venue" } : {}),
  });

  if (workerId) {
    events.docs = events.docs.map((event) => ({
      id: event.id,
      name: event.name,
      date: event.date,
      time: event.time ?? "",
      venue: event.venue ?? "",
    }));
  }

  console.log("[events] listed", {
    count: events.docs.length,
    role: workerId ? "worker" : "admin",
  });
  return events;
}

export async function getEvent(id, workerId) {
  if (workerId && !(await Task.exists({ workerId, eventId: id }))) {
    throw serviceError(404, "Not found.");
  }

  const event = await Event.findOne({ id });
  if (!event) throw serviceError(404, "Event not found.");

  if (workerId) {
    return {
      id: event.id,
      name: event.name,
      date: event.date,
      time: event.time ?? "",
      venue: event.venue ?? "",
    };
  }

  console.log("[events] retrieved", { eventId: event.id });
  return event;
}

export async function createEvent(input) {
  const payload = input || {};

  if (typeof payload !== "object" || Array.isArray(payload)) {
    throw serviceError(400, "Invalid event data.");
  }

  validateEvent(payload);

  if (!(await Client.findOne({
    id: payload.clientId.trim(),
    isActive: { $ne: false },
  }))) {
    throw serviceError(404, "Active client not found.");
  }

  const now = new Date().toISOString();
  const event = await Event.create({
    ...eventPayload(payload),
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  });

  console.log("[events] created", { eventId: event.id });
  return event;
}

export async function updateEvent(id, input) {
  if (!isValidString(id)) throw serviceError(400, "Invalid event ID.");

  const payload = input || {};
  if (typeof payload !== "object" || Array.isArray(payload)) {
    throw serviceError(400, "Invalid event data.");
  }

  validateEvent(payload);

  if (!(await Client.findOne({
    id: payload.clientId.trim(),
    isActive: { $ne: false },
  }))) {
    throw serviceError(404, "Active client not found.");
  }

  const event = await Event.findOneAndUpdate(
    { id },
    { ...eventPayload(payload), updatedAt: new Date().toISOString() },
    { new: true, runValidators: true },
  );

  if (!event) throw serviceError(404, "Event not found.");

  console.log("[events] updated", { eventId: event.id });
  return event;
}

export async function removeEvent(id) {
  if (!isValidString(id)) throw serviceError(400, "Invalid event ID.");

  const event = await Event.findOne({ id });
  if (!event) throw serviceError(404, "Event not found.");

  const [hasBookings, hasTasks] = await Promise.all([
    Booking.exists({ eventId: event.id }),
    Task.exists({ eventId: event.id }),
  ]);

  if (hasBookings || hasTasks) {
    throw serviceError(409, "Cannot delete an event while bookings or tasks are linked to it.");
  }

  await event.deleteOne();
  console.log("[events] deleted", { eventId: event.id });
  return { message: "Event deleted successfully." };
}