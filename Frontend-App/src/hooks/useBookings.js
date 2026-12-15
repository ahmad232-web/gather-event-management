import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";
import usePagination from "./usePagination";

const emptyRecords = [];

async function getRecords(path) {
  const { data } = await apiClient.get(`${path}?pagination=false`);
  return data.docs;
}

export default function useBookings({ enabled = true } = {}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const bookingsQuery = useQuery({
    queryKey: ["bookings"],
    queryFn: () => getRecords("/api/v1/bookings"),
    enabled,
  });
  const clientsQuery = useQuery({
    queryKey: ["clients"],
    queryFn: () => getRecords("/api/v1/clients"),
    enabled,
  });
  const eventsQuery = useQuery({
    queryKey: ["events"],
    queryFn: () => getRecords("/api/v1/events"),
    enabled,
  });
  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const request = id
        ? apiClient.patch(`/api/v1/bookings/${encodeURIComponent(id)}`, payload)
        : apiClient.post("/api/v1/bookings", payload);
      const { data } = await request;
      return data;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiClient.delete(`/api/v1/bookings/${encodeURIComponent(id)}`),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]),
  });
  const bookings = bookingsQuery.data ?? emptyRecords;
  const clients = clientsQuery.data ?? emptyRecords;
  const events = eventsQuery.data ?? emptyRecords;
  const clientName = (id) =>
    clients.find((client) => client.id === id)?.name ?? "Unknown client";
  const eventName = (id) =>
    events.find((event) => event.id === id)?.name ?? "Unknown event";

  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return bookings.filter(
        (booking) =>
          (filter === "All statuses" || booking.status === filter) &&
          `${clients.find((client) => client.id === booking.clientId)?.name ?? ""} ${events.find((event) => event.id === booking.eventId)?.name ?? ""}`
            .toLowerCase()
            .includes(term),
      );
    },
    [bookings, clients, events, filter, search],
  );
  const { currentPage, setPage, visibleItems } = usePagination(rows, [
    filter,
    search,
  ]);

  return {
    search,
    setSearch,
    filter,
    setFilter,
    currentPage,
    setPage,
    bookings,
    clients,
    events,
    rows,
    visibleRows: visibleItems,
    clientName,
    eventName,
    isLoading: enabled && (
      bookingsQuery.isPending ||
      clientsQuery.isPending ||
      eventsQuery.isPending
    ),
    error: enabled
      ? bookingsQuery.error || clientsQuery.error || eventsQuery.error
      : null,
    saveBooking: saveMutation.mutateAsync,
    deleteBooking: deleteMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
}
