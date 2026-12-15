import Event from "../models/event.js";
import Task from "../models/task.js";
import {
  taskResponse,
  workerTaskResponse,
} from "../services/taskService.js";

function dateKey(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

const dashboardController = async (request, response) => {
  if (request.user.role === "worker") {
    const tasks = await Task.find({ workerId: request.user.workerId })
      .sort({ due: 1 })
      .select("id eventId title description due priority status");
    const eventIds = [...new Set(tasks.map((task) => task.eventId))];
    const events = await Event.find({ id: { $in: eventIds } })
      .sort({ date: 1 })
      .select("id name date time venue");
    const today = new Date().toISOString().slice(0, 10);
    const upcomingEvents = events.filter((event) => {
      const eventDate = dateKey(event.date);
      return eventDate && eventDate >= today;
    });

    return response.json({
      role: "worker",
      events,
      tasks: tasks.map(workerTaskResponse),
      summary: {
        upcomingEvents: upcomingEvents.length,
        assignedTasks: tasks.length,
        completedTasks: tasks.filter(
          (task) => taskResponse(task).status === "COMPLETED",
        ).length,
      },
    });
  }

  const events = await Event.find();
  const now = new Date();
  const year = now.getUTCFullYear();

  const eventsThisYear = events.filter(
    (event) => new Date(event.createdAt || "").getUTCFullYear() === year,
  ).length;
  const eventsLastYear = events.filter(
    (event) => new Date(event.createdAt || "").getUTCFullYear() === year - 1,
  ).length;

  const chart = [];
  for (let monthsAgo = 5; monthsAgo >= 0; monthsAgo--) {
    const date = new Date(Date.UTC(year, now.getUTCMonth() - monthsAgo, 1));
    const monthKey = date.toISOString().slice(0, 7);
    const monthName = date.toLocaleString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    const eventCount = events.filter(
      (event) => String(event.createdAt || "").slice(0, 7) === monthKey,
    ).length;

    chart.push({ month: monthName, events: eventCount });
  }

  let growthPercent = null;
  if (eventsLastYear > 0) {
    growthPercent =
      Math.round(((eventsThisYear - eventsLastYear) / eventsLastYear) * 1000) /
      10;
  }

  console.log("[dashboard] summary generated", {
    eventCount: events.length,
    year,
  });
  response.json({ chart, eventsThisYear, growthPercent });
};

export default dashboardController;
