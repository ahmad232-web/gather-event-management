// Shared page state and slicing used by the booking, client, task, and event hooks.
import { useEffect, useMemo, useState } from "react";
import { PAGE_SIZE } from "../utils/pagination";

export default function usePagination(items, resetValues = []) {
  const [page, setPage] = useState(1);
  const resetKey = JSON.stringify(resetValues);

  useEffect(() => setPage(1), [resetKey]);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleItems = useMemo(
    () =>
      items.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      ),
    [currentPage, items],
  );

  return { currentPage, setPage, visibleItems };
}
