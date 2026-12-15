import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";
import { today } from "../utils/workspace";
import { dateKey } from "../utils/formatters";
import usePagination from "./usePagination";

const emptyRecords = [];

async function getRecords(path) {
  const { data } = await apiClient.get(`${path}?pagination=false`);
  return data.docs;
}

export default function useClients() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const clientsQuery = useQuery({
    queryKey: ["clients"],
    queryFn: () => getRecords("/api/v1/clients"),
  });
  const eventsQuery = useQuery({
    queryKey: ["events"],
    queryFn: () => getRecords("/api/v1/events"),
  });
  const bookingsQuery = useQuery({
    queryKey: ["bookings"],
    queryFn: () => getRecords("/api/v1/bookings"),
  });
  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const request = id
        ? apiClient.patch(`/api/v1/clients/${encodeURIComponent(id)}`, payload)
        : apiClient.post("/api/v1/clients", payload);
      const { data } = await request;
      return data;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["clients"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiClient.delete(`/api/v1/clients/${encodeURIComponent(id)}`),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["clients"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]),
  });
  const clients = clientsQuery.data ?? emptyRecords;
  const events = eventsQuery.data ?? emptyRecords;
  const bookings = bookingsQuery.data ?? emptyRecords;
  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return clients.filter((client) =>
        `${client.name} ${client.company} ${client.email}`
          .toLowerCase()
          .includes(term),
      );
    },
    [clients, search],
  );
  const upcomingEvents = useMemo(
    () => events.filter((event) => {
      const key = dateKey(event.date);
      return key && key >= today;
    }),
    [events],
  );
  const { currentPage, setPage, visibleItems } = usePagination(rows, [search]);

  return {
    search,
    setSearch,
    currentPage,
    setPage,
    clients,
    events,
    bookings,
    rows,
    visibleRows: visibleItems,
    upcomingEvents,
    isLoading:
      clientsQuery.isPending ||
      eventsQuery.isPending ||
      bookingsQuery.isPending,
    error: clientsQuery.error || eventsQuery.error || bookingsQuery.error,
    saveClient: saveMutation.mutateAsync,
    deleteClient: deleteMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
}
