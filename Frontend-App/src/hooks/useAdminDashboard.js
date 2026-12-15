import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "./apiClient";
import { today } from "../utils/workspace";
import { dateKey } from "../utils/formatters";

const emptyRecords = [];

async function getRecords(path) {
  const { data } = await apiClient.get(`${path}?pagination=false`);
  return data.docs;
}

export function useDashboardCore(role, userId = "") {
  const isAdmin = role === "admin";
  const isWorker = role === "worker";
  const dashboardQuery = useQuery({
    queryKey: ["dashboard", role, userId],
    queryFn: async () => {
      const { data } = await apiClient.get("/api/v1/dashboard");
      return data;
    },
  });
  const eventsQuery = useQuery({
    queryKey: ["events", role, isWorker ? userId : ""],
    queryFn: () => getRecords("/api/v1/events"),
    enabled: isAdmin,
  });
  const clientsQuery = useQuery({
    queryKey: ["clients"],
    queryFn: () => getRecords("/api/v1/clients"),
    enabled: isAdmin,
  });
  const bookingsQuery = useQuery({
    queryKey: ["bookings"],
    queryFn: () => getRecords("/api/v1/bookings"),
    enabled: isAdmin,
  });
  const tasksQuery = useQuery({
    queryKey: ["tasks", role, isWorker ? userId : ""],
    queryFn: () => getRecords("/api/v1/tasks"),
    enabled: isAdmin,
  });

  const workerEvents = isWorker
    ? dashboardQuery.data?.events ?? emptyRecords
    : emptyRecords;
  const workerTasks = isWorker
    ? dashboardQuery.data?.tasks ?? emptyRecords
    : emptyRecords;
  const events = isWorker ? workerEvents : eventsQuery.data ?? emptyRecords;
  const clients = clientsQuery.data ?? emptyRecords;
  const bookings = bookingsQuery.data ?? emptyRecords;
  const tasks = isWorker ? workerTasks : tasksQuery.data ?? emptyRecords;
  const derived = useMemo(() => {
    const upcoming = events
      .filter((event) => {
        const key = dateKey(event.date);
        return key && key >= today;
      })
      .sort((a, b) => dateKey(a.date).localeCompare(dateKey(b.date)));
    const nearTerm = upcoming.filter(
      (event) => {
        const daysUntilEvent =
          (Date.parse(`${dateKey(event.date)}T00:00:00Z`) -
            Date.parse(`${today}T00:00:00Z`)) /
          86400000;
        return daysUntilEvent <= 30;
      },
    );
    const next = upcoming[0];
    const daysUntil = next
      ? Math.ceil(
          (Date.parse(`${dateKey(next.date)}T00:00:00Z`) -
            Date.parse(`${today}T00:00:00Z`)) /
            86400000,
        )
      : 0;
    const completedTasks = tasks.filter(
      (task) => task.status === "COMPLETED" || task.status === "Completed",
    );

    return {
      upcoming,
      nearTerm,
      activeBookings: bookings.filter(
        (booking) => booking.status !== "Cancelled",
      ).length,
      unpaidBookings: bookings.filter(
        (booking) =>
          booking.status !== "Cancelled" && booking.payment !== "Paid",
      ).length,
      next,
      daysUntil,
      completedTasks,
      incompleteTasks: tasks.filter(
        (task) => task.status !== "COMPLETED" && task.status !== "Completed",
      ),
      recentBookings: [...bookings]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 3),
    };
  }, [bookings, events, tasks]);

  const clientName = (id) =>
    clients.find((client) => client.id === id)?.name ?? "Unknown client";
  const eventName = (id) =>
    events.find((event) => event.id === id)?.name ?? "Unknown event";

  return {
    ...derived,
    data: { clients, events, bookings, tasks },
    dashboard: dashboardQuery.data ?? {
      chart: [],
      eventsThisYear: 0,
      growthPercent: null,
    },
    summary: dashboardQuery.data?.summary ?? {},
    clientName,
    eventName,
    isLoading:
      dashboardQuery.isPending ||
      (isAdmin &&
        (eventsQuery.isPending ||
          clientsQuery.isPending ||
          bookingsQuery.isPending ||
          tasksQuery.isPending)),
    error:
      dashboardQuery.error ||
      (isAdmin
        ? eventsQuery.error ||
          clientsQuery.error ||
          bookingsQuery.error ||
          tasksQuery.error
        : null),
  };
}

export default function useAdminDashboard() {
  return useDashboardCore("admin");
}
