import {
  getWorker,
  listWorkers,
  removeWorker,
  saveWorker,
} from "../services/workerService.js";

function listOptions(query) {
  return {
    page: query.page || 1,
    limit: query.limit || 4,
    pagination: query.pagination !== "false",
  };
}

const list = async (request, response) => {
  response.json(await listWorkers(listOptions(request.query)));
};

const get = async (request, response) => {
  response.json(await getWorker(request.params.id));
};

const create = async (request, response) => {
  response.status(201).json(await saveWorker(null, request.body));
};

const update = async (request, response) => {
  response.json(await saveWorker(request.params.id, request.body));
};

const remove = async (request, response) => {
  await removeWorker(request.params.id);
  response.status(204).end();
};

export default { list, get, create, update, delete: remove };
