
import { randomUUID } from "node:crypto";
import Booking from "../models/booking.js";
import Client from "../models/client.js";
import Event from "../models/event.js";

function serviceError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function isValidString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

async function hasClient(clientId) {
  return isValidString(clientId) && Boolean(await Client.exists({ id: clientId.trim() }));
}

async function hasEvent(eventId) {
  return isValidString(eventId) && Boolean(await Event.exists({ id: eventId.trim() }));
}

// Validate all booking form fields.
function validateBooking(payload) {
  if (!isValidString(payload.clientId) || !isValidString(payload.eventId)) {
    throw serviceError(400, "Please select a client and event.");
  }

  const date = new Date(payload.date);

  if (
    !isValidString(payload.date) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== payload.date
  ) {
    throw serviceError(400, "Please provide a valid booking date.");
  }

  if (!Number.isInteger(payload.guests) || payload.guests < 1) {
    throw serviceError(400, "Guest count must be at least 1.");
  }

  if (!Number.isFinite(payload.amount) || payload.amount < 0) {
    throw serviceError(400, "Please provide a valid amount.");
  }

  if (!["Unpaid", "Partial", "Paid"].includes(payload.payment)) {
    throw serviceError(400, "Invalid payment status.");
  }

  if (!["Pending", "Confirmed", "Cancelled"].includes(payload.status)) {
    throw serviceError(400, "Invalid booking status.");
  }
}

export async function listBookings(options) {
  const bookings = await Booking.paginate(
    {},
    {
      ...options,
      sort: { date: -1 },
    },
  );
  console.log("[bookings] listed", { count: bookings.docs.length });
  return bookings;
}

export async function getBooking(id) {
  const booking = await Booking.findOne({ id });
  if (!booking) {
    console.log("[bookings] not found", { bookingId: id });
    throw serviceError(404, "Not found.");
  }
  console.log("[bookings] retrieved", { bookingId: booking.id });
  return booking;
}

export async function createBooking(input) {
  const payload = input || {};

  if (typeof payload !== "object" || Array.isArray(payload)) {
    throw serviceError(400, "Invalid booking data.");
  }

  validateBooking(payload);

  if (!(await hasClient(payload.clientId)) || !(await hasEvent(payload.eventId))) {
    throw serviceError(400, "Choose an existing client and event.");
  }

  const now = new Date().toISOString();
  const booking = await Booking.create({
    ...payload,
    clientId: payload.clientId.trim(),
    eventId: payload.eventId.trim(),
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  });

  console.log("[bookings] created", { bookingId: booking.id });
  return booking;
}

export async function updateBooking(id, input) {
  const existing = await Booking.findOne({ id });

  if (!existing) {
    throw serviceError(404, "Not found.");
  }

  const updates = input || {};

  if (typeof updates !== "object" || Array.isArray(updates)) {
    throw serviceError(400, "Invalid booking data.");
  }

  // Combine existing booking fields with the new input.
  const payload = { ...existing.toObject(), ...updates };

  validateBooking(payload);

  if (!(await hasClient(payload.clientId)) || !(await hasEvent(payload.eventId))) {
    throw serviceError(400, "Choose an existing client and event.");
  }

  const booking = await Booking.findOneAndUpdate(
    { id },
    {
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    },
    { new: true, runValidators: true },
  );

  if (!booking) throw serviceError(404, "Not found.");

  console.log("[bookings] updated", { bookingId: booking.id });
  return booking;
}

export async function removeBooking(id) {
  const booking = await Booking.findOneAndDelete({ id });

  if (!booking) {
    throw serviceError(404, "Not found.");
  }

  console.log("[bookings] deleted", { bookingId: booking.id });
}
