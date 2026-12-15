import {
  createClient,
  getClient,
  listClients,
  removeClient,
  updateClient,
} from "../services/clientService.js";

function listOptions(query) {
  return {
    page: query.page || 1,
    limit: query.limit || 4,
    pagination: query.pagination !== "false",
  };
}

const list = async (request, response) => {
  response.json(await listClients(listOptions(request.query)));
};

const get = async (request, response) => {
  response.json(await getClient(request.params.id));
};

const create = async (request, response) => {
  response.status(201).json(await createClient(request.body));
};

const update = async (request, response) => {
  response.json(await updateClient(request.params.id, request.body));
};

const remove = async (request, response) => {
  await removeClient(request.params.id);
  response.status(204).end();
};

export default { list, get, create, update, delete: remove };
