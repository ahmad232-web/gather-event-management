import { useForm } from "react-hook-form";
import { dateKey } from "../../utils/formatters";

export default function EventForm({ clients, initialValues, onSave, onClose }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      clientId: initialValues?.clientId ?? clients[0]?.id ?? "",
      date:
        dateKey(initialValues?.date) ?? new Date().toISOString().slice(0, 10),
      time: initialValues?.time ?? "",
      venue: initialValues?.venue ?? "",
    },
  });

  async function submit(values) {
    try {
      await onSave({
        name: values.name.trim(),
        clientId: values.clientId,
        date: values.date,
        time: values.time,
        venue: values.venue.trim(),
      });
    } catch (error) {
      setError("root.server", {
        message:
          error instanceof Error ? error.message : "Could not save event.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)}>
      <div className="form-grid">
        <label className="span-2">
          Event name
          <input {...register("name", { required: "Please enter an event name." })} />
        </label>
        <label>
          Client
          <select {...register("clientId", { required: "Please select a client." })}>
            <option value="">Select a client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            {...register("date", { required: "Please select a date." })}
          />
        </label>
        <label>
          Time
          <input
            type="time"
            {...register("time", { required: "Please select a time." })}
          />
        </label>
        <label className="span-2">
          Venue
          <input {...register("venue", { required: "Please enter a venue." })} />
        </label>
      </div>
      {errors.root?.server && (
        <p className="form-error" role="alert">
          {errors.root.server.message}
        </p>
      )}
      <div className="modal-actions">
        <button type="button" className="btnx btnx-secondary" onClick={onClose}>
          Cancel
        </button>
        <button
          type="submit"
          className="btnx btnx-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : "Save event"}
        </button>
      </div>
    </form>
  );
}
