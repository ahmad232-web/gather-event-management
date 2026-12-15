import {
  completeAssignedTask,
  getTask,
  listTasks,
  removeTask,
  saveTask,
} from "../services/taskService.js";

function listOptions(query) {
  return {
    page: query.page || 1,
    limit: query.limit || 4,
    pagination: query.pagination !== "false",
  };
}

const list = async (request, response) => {
  const workerId = request.user.role === "worker" ? request.user.workerId : null;
  response.json(await listTasks(listOptions(request.query), workerId));
};

const get = async (request, response) => {
  const workerId = request.user.role === "worker" ? request.user.workerId : null;
  response.json(await getTask(request.params.id, workerId));
};

const create = async (request, response) => {
  response.status(201).json(await saveTask(null, request.body));
};

const update = async (request, response) => {
  response.json(await saveTask(request.params.id, request.body));
};

const complete = async (request, response) => {
  response.json(
    await completeAssignedTask(request.params.id, request.user.workerId),
  );
};

const remove = async (request, response) => {
  await removeTask(request.params.id);
  response.status(204).end();
};

export default { list, get, create, update, complete, delete: remove };
