
import { randomUUID } from "node:crypto";
import Client from "../models/client.js";

// Create an error with an HTTP status code.
function serviceError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Check whether a value is a non-empty string.
function isValidString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// Validate client form properties.
function validateClient(payload) {
  if (
    !isValidString(payload.name) ||
    !isValidString(payload.email) ||
    !isValidString(payload.phone) ||
    !isValidString(payload.address)
  ) {
    throw serviceError(400, "Please provide all required client details.");
  }

  // Validate email format.
  const email = payload.email.trim();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw serviceError(400, "Please provide a valid email address.");
  }
}

// Return only the properties allowed from ClientForm.
function clientPayload(payload) {
  return {
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    address: typeof payload.address === "string" ? payload.address.trim() : ""
  };
}

// GET: Get all active clients.
export async function listClients(options = {}) {
  const clients = await Client.paginate(
    { isActive: true },
    {
      ...options,
      sort: { name: 1 },
    },
  );

  console.log("[clients] listed", {
    count: clients.docs.length,
  });

  return clients;
}

// GET: Get one client by ID.
export async function getClient(id) {
  if (!isValidString(id)) {
    throw serviceError(400, "Invalid client ID.");
  }

  const client = await Client.findOne({ id });

  if (!client) {
    throw serviceError(404, "Client not found.");
  }

  console.log("[clients] retrieved", {
    clientId: client.id,
  });

  return client;
}

// CREATE: Create a new client.
export async function createClient(input) {
  const payload = input || {};

  validateClient(payload);

  const now = new Date().toISOString();

  const client = await Client.create({
    ...clientPayload(payload),
    company: typeof payload.company === "string" ? payload.company.trim() : "",
    id: randomUUID(),
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  console.log("[clients] created", {
    clientId: client.id,
  });

  return client;
}

// UPDATE: Update an existing client.
export async function updateClient(id, input) {
  if (!isValidString(id)) {
    throw serviceError(400, "Invalid client ID.");
  }

  const payload = input || {};

  if (
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    throw serviceError(400, "Invalid client data.");
  }

  validateClient(payload);

  const client = await Client.findOneAndUpdate(
    { id },
    {
      ...clientPayload(payload),
      updatedAt: new Date().toISOString(),
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!client) {
    throw serviceError(404, "Client not found.");
  }

  console.log("[clients] updated", {
    clientId: client.id,
  });

  return client;
}

// DELETE: Deactivate a client without deleting historical records.
export async function removeClient(id) {
  if (!isValidString(id)) {
    throw serviceError(400, "Invalid client ID.");
  }

  const client = await Client.findOne({ id });

  if (!client) {
    throw serviceError(404, "Client not found.");
  }

  if (!client.isActive) {
    throw serviceError(400, "Client is already inactive.");
  }

  client.isActive = false;
  client.updatedAt = new Date().toISOString();

  await client.save();

  console.log("[clients] deactivated", {
    clientId: client.id,
  });

  return {
    message: "Client removed successfully.",
  };
}
