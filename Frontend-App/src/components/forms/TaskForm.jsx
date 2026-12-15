import { useForm } from "react-hook-form";
import { dateKey } from "../../utils/formatters";

export default function TaskForm({
  events,
  workers,
  initialValues,
  onSave,
  onClose,
}) {
  const defaultEventId = initialValues?.eventId ?? events[0]?.id ?? "";
  const defaultEvent = events.find((event) => event.id === defaultEventId);
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      eventId: defaultEventId,
      workerId: workers[0]?.id ?? "",
      priority: "Medium",
      status: "PENDING",
      ...initialValues,
      description: initialValues?.description ?? initialValues?.title ?? "",
      due:
        dateKey(initialValues?.due) ??
        dateKey(defaultEvent?.date) ??
        new Date().toISOString().slice(0, 10),
      startTime: initialValues?.startTime ?? "",
    },
  });

  async function submit(values) {
    try {
      await onSave({
        ...values,
        description: values.description.trim(),
        workerId: values.workerId,
      });
    } catch (error) {
      setError("root.server", {
        message: error instanceof Error ? error.message : "Could not save task.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)}>
      <div className="form-grid">
        <label className="span-2">
          Task description
          <textarea {...register("description", { required: "Enter a task description.", maxLength: 2000 })} />
        </label>
        <label>
          Worker
          <select {...register("workerId", { required: "Choose a worker." })}>
            <option value="">Select a worker</option>
            {workers.map((worker) => (
              <option
                key={worker.id}
                value={worker.id}
              >
                {worker.label ? `${worker.name} - ${worker.label}` : worker.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Event
          <select
            {...register("eventId", {
              required: "Choose an event.",
              onChange: (changeEvent) => {
                const event = events.find(
                  (item) => item.id === changeEvent.target.value,
                );
                const eventDate = dateKey(event?.date);
                if (eventDate) {
                  setValue("due", eventDate, { shouldValidate: true });
                }
              },
            })}
          >
            <option value="">Select an event</option>
            {events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
          </select>
        </label>
        <label>
          Due date
          <input type="date" {...register("due", { required: "Choose a due date." })} />
        </label>
        <label>
          Task start time
          <input type="time" {...register("startTime")} />
        </label>
        <label>
          Priority
          <select {...register("priority", { required: true })}>
            {["Low", "Medium", "High"].map((priority) => <option key={priority}>{priority}</option>)}
          </select>
        </label>
        <label>
          Status
          <select {...register("status", { required: true })}>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </label>
      </div>
      {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
      <div className="modal-actions">
        <button type="button" className="btnx btnx-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btnx btnx-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save task"}
        </button>
      </div>
    </form>
  );
}
