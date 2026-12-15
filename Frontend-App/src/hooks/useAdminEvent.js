import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";
import usePagination from "./usePagination";
import { dateKey } from "../utils/formatters";

const emptyRecords = [];

async function getEvents() {
  const { data } = await apiClient.get("/api/v1/events?pagination=false");
  return data.docs;
}

async function getClients() {
  const { data } = await apiClient.get("/api/v1/clients?pagination=false");
  return data.docs;
}

export function useEventsCore({
  role = "admin",
  userId = "",
} = {}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date");
  const eventsQuery = useQuery({
    queryKey: ["events", role, userId],
    queryFn: getEvents,
  });
  const clientsQuery = useQuery({
    queryKey: ["clients"],
    queryFn: getClients,
    enabled: role === "admin",
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const request = id
        ? apiClient.patch(`/api/v1/events/${encodeURIComponent(id)}`, payload)
        : apiClient.post("/api/v1/events", payload);
      const { data } = await request;
      return data;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["events"] }),
        queryClient.invalidateQueries({ queryKey: ["events", role] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiClient.delete(`/api/v1/events/${encodeURIComponent(id)}`),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["events"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]),
  });

  const events = eventsQuery.data ?? emptyRecords;
  const clients = clientsQuery.data ?? emptyRecords;
  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return events
        .filter((event) =>
          `${event.name} ${clients.find((client) => client.id === event.clientId)?.name ?? ""} ${event.venue}`
            .toLowerCase()
            .includes(term),
        )
        .sort((a, b) =>
          sort === "date"
            ? (dateKey(a.date) ?? "").localeCompare(dateKey(b.date) ?? "")
            : a.name.localeCompare(b.name),
        );
    },
    [clients, events, search, sort],
  );
  const { currentPage, setPage, visibleItems } = usePagination(rows, [
    search,
    sort,
  ]);

  return {
    events,
    clients,
    rows,
    visibleRows: visibleItems,
    search,
    setSearch,
    sort,
    setSort,
    currentPage,
    setPage,
    isLoading:
      eventsQuery.isPending ||
      (role === "admin" && clientsQuery.isPending),
    error: eventsQuery.error || clientsQuery.error,
    saveEvent: saveMutation.mutateAsync,
    deleteEvent: deleteMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

export default function useAdminEvent(options = {}) {
  return useEventsCore({ ...options, role: "admin" });
}
