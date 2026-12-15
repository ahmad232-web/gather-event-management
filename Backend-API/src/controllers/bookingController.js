import {
  createBooking,
  getBooking,
  listBookings,
  removeBooking,
  updateBooking,
} from "../services/bookingService.js";

function listOptions(query) {
  return {
    page: query.page || 1,
    limit: query.limit || 4,
    pagination: query.pagination !== "false",
  };
}

const list = async (request, response) => {
  response.json(await listBookings(listOptions(request.query)));
};

const get = async (request, response) => {
  response.json(await getBooking(request.params.id));
};

const create = async (request, response) => {
  response.status(201).json(await createBooking(request.body));
};

const update = async (request, response) => {
  response.json(await updateBooking(request.params.id, request.body));
};

const remove = async (request, response) => {
  await removeBooking(request.params.id);
  response.status(204).end();
};

export default { list, get, create, update, delete: remove };
