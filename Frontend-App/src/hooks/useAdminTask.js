import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";
import usePagination from "./usePagination";

const emptyRecords = [];

async function getRecords(path) {
  const { data } = await apiClient.get(`${path}?pagination=false`);
  return data.docs;
}

async function refreshTaskData(queryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["tasks"] }),
    queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
  ]);
}

export function useTasksCore({
  role = "admin",
  userId = "",
} = {}) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All tasks");
  const tasksQuery = useQuery({
    queryKey: ["tasks", role, userId],
    queryFn: () => getRecords("/api/v1/tasks"),
  });
  const eventsQuery = useQuery({
    queryKey: ["events", role, userId],
    queryFn: () => getRecords("/api/v1/events"),
  });
  const workersQuery = useQuery({
    queryKey: ["workers"],
    queryFn: () => getRecords("/api/v1/workers"),
    enabled: role === "admin",
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const request = id
        ? apiClient.patch(`/api/v1/tasks/${encodeURIComponent(id)}`, payload)
        : apiClient.post("/api/v1/tasks", payload);
      const { data } = await request;
      return data;
    },
    onSuccess: () => refreshTaskData(queryClient),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiClient.delete(`/api/v1/tasks/${encodeURIComponent(id)}`),
    onSuccess: () => refreshTaskData(queryClient),
  });
  const completeMutation = useMutation({
    mutationFn: (id) =>
      apiClient.patch(`/api/v1/tasks/${encodeURIComponent(id)}/complete`),
    onSuccess: () => refreshTaskData(queryClient),
  });

  const tasks = tasksQuery.data ?? emptyRecords;
  const events = eventsQuery.data ?? emptyRecords;
  const workers = workersQuery.data ?? emptyRecords;
  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return tasks.filter((task) => {
        const statusMatches =
          filter === "All tasks" || task.status === filter;
        const eventName =
          events.find((event) => event.id === task.eventId)?.name ?? "";
        const workerName =
          workers.find((worker) => worker.id === task.workerId)?.name ??
          task.owner ??
          "";
        return (
          statusMatches &&
          `${task.description ?? task.title} ${eventName} ${workerName}`
            .toLowerCase()
            .includes(term)
        );
      });
    },
    [events, filter, search, tasks, workers],
  );
  const { currentPage, setPage, visibleItems } = usePagination(rows, [
    filter,
    search,
  ]);
  const eventFor = (id) => events.find((event) => event.id === id);
  const eventName = (id) => eventFor(id)?.name ?? "Unknown event";

  return {
    search,
    setSearch,
    filter,
    setFilter,
    tasks,
    events,
    workers,
    currentPage,
    setPage,
    rows,
    visibleRows: visibleItems,
    eventFor,
    eventName,
    isLoading:
      tasksQuery.isPending ||
      eventsQuery.isPending ||
      (role === "admin" && workersQuery.isPending),
    error:
      tasksQuery.error ||
      eventsQuery.error ||
      (role === "admin" ? workersQuery.error : null),
    saveTask: saveMutation.mutateAsync,
    deleteTask: deleteMutation.mutateAsync,
    completeTask: completeMutation.mutateAsync,
    isSaving: saveMutation.isPending || completeMutation.isPending,
  };
}

export default function useAdminTask(options = {}) {
  return useTasksCore({ ...options, role: "admin" });
}
