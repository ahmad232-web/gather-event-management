import { useState } from "react";
import { Check } from "lucide-react";
import Badge from "../../components/common/Badge";
import Empty from "../../components/common/Empty";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import { shortDate, timeLabel } from "../../utils/formatters";
import useWorkerTasks from "../../hooks/useWorkerTasks";

export default function Tasks({ userId = "" }) {
  const tasks = useWorkerTasks({ role: "worker", userId });
  const [actionError, setActionError] = useState("");

  async function completeTask(id) {
    setActionError("");
    try {
      await tasks.completeTask(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not complete task.",
      );
    }
  }

  if (tasks.isLoading) return <p>Loading tasks...</p>;
  if (tasks.error) {
    return <p className="form-error" role="alert">{tasks.error.message}</p>;
  }

  return (
    <>
      <PageIntro
        eyebrow="MY WORK"
        title="My tasks"
        description="Tasks assigned to your worker account."
      />
      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      <div className="panel list-panel">
        <div className="toolbar">
          <SearchBar
            value={tasks.search}
            onChange={tasks.setSearch}
            placeholder="Find a task by description or event"
          />
          <span className="text-[10px] text-slate-500">
            {tasks.rows.length} {tasks.rows.length === 1 ? "task" : "tasks"}
          </span>
        </div>
        <div className="task-list">
          {tasks.visibleRows.map((task) => {
            const event = tasks.eventFor(task.eventId);
            return (
              <div className="task-list-row" key={task.id}>
                {task.status !== "COMPLETED" ? (
                  <button
                    className="check-circle"
                    aria-label={`Complete ${task.description ?? task.title}`}
                    disabled={tasks.isSaving}
                    onClick={() => completeTask(task.id)}
                  >
                    <Check size={14} />
                  </button>
                ) : (
                  <span className="check-circle checked" aria-label="Completed">
                    <Check size={14} />
                  </span>
                )}
                <div className={task.status === "COMPLETED" ? "done-task" : ""}>
                  <b>{task.description ?? task.title}</b>
                  <small>
                    {event?.name ?? tasks.eventName(task.eventId)} ·{" "}
                    {event?.venue || "Venue not provided"} ·{" "}
                    {event?.date ? shortDate(event.date) : "Date unavailable"}
                    {timeLabel(event?.time) ? ` · ${timeLabel(event.time)}` : ""} ·
                    Due {shortDate(task.due)}
                    {timeLabel(task.startTime) ? ` · Starts ${timeLabel(task.startTime)}` : ""}
                  </small>
                </div>
                <Badge>{task.status}</Badge>
              </div>
            );
          })}
        </div>
        {!tasks.rows.length && <Empty text="No tasks are assigned to you." />}
        <Pagination
          totalItems={tasks.rows.length}
          page={tasks.currentPage}
          onChange={tasks.setPage}
        />
      </div>
    </>
  );
}
