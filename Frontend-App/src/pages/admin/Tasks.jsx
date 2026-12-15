import { useState } from "react";
import { Check, Plus, Settings2, X } from "lucide-react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import TaskForm from "../../components/forms/TaskForm";
import { shortDate, timeLabel } from "../../utils/formatters";
import useAdminTask from "../../hooks/useAdminTask";

const taskFilters = [
  { value: "All tasks", label: "All tasks" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETED", label: "Completed" },
];

export default function Tasks() {
  const tasks = useAdminTask();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  async function saveTask(payload) {
    await tasks.saveTask({ id: editing?.id, payload });
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    setActionError("");
    try {
      await tasks.deleteTask(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not delete task.",
      );
    }
  }

  function openForm(task = null) {
    setEditing(task);
    setFormOpen(true);
  }

  if (tasks.isLoading) return <p>Loading tasks...</p>;
  if (tasks.error)
    return (
      <p className="form-error" role="alert">
        {tasks.error.message}
      </p>
    );

  return (
    <>
      <PageIntro
        eyebrow="OPERATIONS"
        title="Tasks"
        description="A clear next step for every moving part."
        action={<Button onClick={() => openForm()}><Plus size={17} /> New task</Button>}
      />
      <div className="task-filters">
          {taskFilters.map(({ value, label }) => (
            <button
              key={value}
              className={tasks.filter === value ? "selected" : ""}
              onClick={() => tasks.setFilter(value)}
            >
              {label}
              <span>
                {value === "All tasks"
                  ? tasks.tasks.length
                  : tasks.tasks.filter((task) => task.status === value).length}
              </span>
            </button>
          ))}
      </div>
      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
      <div className="panel list-panel">
        <div className="toolbar">
          <SearchBar
            value={tasks.search}
            onChange={tasks.setSearch}
            placeholder="Find a task by description, event, or worker"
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
                <span
                  className={`check-circle ${task.status === "COMPLETED" ? "checked" : ""}`}
                  aria-label={task.status}
                >
                  {task.status === "COMPLETED" && <Check size={14} />}
                </span>
                <div className={task.status === "COMPLETED" ? "done-task" : ""}>
                  <b>{task.description ?? task.title}</b>
                  <small>
                    {event?.name ?? tasks.eventName(task.eventId)} ·{" "}
                    {event?.venue ?? "Location unavailable"} ·{" "}
                    {event?.date ? shortDate(event.date) : "Date unavailable"}
                    {timeLabel(event?.time) ? ` · ${timeLabel(event.time)}` : ""} ·
                    Due {shortDate(task.due)}
                    {timeLabel(task.startTime) ? ` · Starts ${timeLabel(task.startTime)}` : ""}
                    {` · ${tasks.workers.find((worker) => worker.id === task.workerId)?.name ?? task.owner ?? "Unassigned"}`}
                  </small>
                </div>
                <span
                  className={`priority priority-${String(task.priority).toLowerCase()}`}
                >
                  {task.priority} priority
                </span>
                <Badge>{task.status}</Badge>
                <div className="row-actions">
                    <button title="Edit task" onClick={() => openForm(task)}>
                      <Settings2 size={15} />
                    </button>
                    <button
                      title="Delete task"
                      onClick={() => deleteTask(task.id)}
                    >
                      <X size={15} />
                    </button>
                </div>
              </div>
            );
          })}
        </div>
        {!tasks.rows.length && (
          <Empty text="No tasks in this view." />
        )}
        <Pagination
          totalItems={tasks.rows.length}
          page={tasks.currentPage}
          onChange={tasks.setPage}
        />
      </div>
      {formOpen && (
        <FormModal
          title={`${editing ? "Edit" : "Create"} task`}
          onClose={() => setFormOpen(false)}
        >
          <TaskForm
            key={editing?.id ?? "new-task"}
            events={tasks.events}
            workers={tasks.workers}
            initialValues={editing}
            onSave={saveTask}
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
