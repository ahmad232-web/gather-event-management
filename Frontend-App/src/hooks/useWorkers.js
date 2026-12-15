import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./apiClient";
import usePagination from "./usePagination";

const emptyRecords = [];

async function getWorkers() {
  const { data } = await apiClient.get("/api/v1/workers?pagination=false");
  return data.docs;
}

export default function useWorkers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const workersQuery = useQuery({
    queryKey: ["workers"],
    queryFn: getWorkers,
  });
  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const request = id
        ? apiClient.patch(`/api/v1/workers/${encodeURIComponent(id)}`, payload)
        : apiClient.post("/api/v1/workers", payload);
      const { data } = await request;
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["workers"] }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiClient.delete(`/api/v1/workers/${encodeURIComponent(id)}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["workers"] }),
  });
  const workers = workersQuery.data ?? emptyRecords;
  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return workers.filter((worker) =>
        `${worker.name} ${worker.label ?? ""} ${worker.email} ${worker.phone ?? ""}`
          .toLowerCase()
          .includes(term),
      );
    },
    [search, workers],
  );
  const { currentPage, setPage, visibleItems } = usePagination(rows, [search]);

  return {
    workers,
    rows,
    visibleRows: visibleItems,
    search,
    setSearch,
    currentPage,
    setPage,
    isLoading: workersQuery.isPending,
    error: workersQuery.error,
    saveWorker: saveMutation.mutateAsync,
    deleteWorker: deleteMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
}
