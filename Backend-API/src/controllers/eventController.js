import {
  createEvent,
  getEvent,
  listEvents,
  removeEvent,
  updateEvent,
} from "../services/eventService.js";

function listOptions(query) {
  return {
    page: query.page || 1,
    limit: query.limit || 4,
    pagination: query.pagination !== "false",
  };
}

function eventPayload(body = {}) {
  const payload = {};
  if (body.name !== undefined) payload.name = body.name;
  if (body.clientId !== undefined) payload.clientId = body.clientId;
  if (body.date !== undefined) payload.date = body.date;
  if (body.time !== undefined) payload.time = body.time;
  if (body.venue !== undefined) payload.venue = body.venue;
  return payload;
}

const list = async (request, response) => {
  const workerId = request.user.role === "worker" ? request.user.workerId : null;
  response.json(await listEvents(listOptions(request.query), workerId));
};

const get = async (request, response) => {
  const workerId = request.user.role === "worker" ? request.user.workerId : null;
  response.json(await getEvent(request.params.id, workerId));
};

const create = async (request, response) => {
  response.status(201).json(await createEvent(eventPayload(request.body)));
};

const update = async (request, response) => {
  response.json(await updateEvent(request.params.id, eventPayload(request.body)));
};

const remove = async (request, response) => {
  await removeEvent(request.params.id);
  response.status(204).end();
};

export default { list, get, create, update, delete: remove };
