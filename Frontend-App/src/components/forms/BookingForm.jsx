import { useForm } from "react-hook-form";
import { dateKey } from "../../utils/formatters";

export default function BookingForm({
  clients,
  events,
  initialValues,
  onSave,
  onClose,
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      clientId: clients[0]?.id ?? "",
      eventId: events[0]?.id ?? "",
      guests: "",
      amount: "",
      payment: "Unpaid",
      status: "Pending",
      ...initialValues,
      date: dateKey(initialValues?.date) ?? new Date().toISOString().slice(0, 10),
    },
  });

  async function submit(values) {
    try {
      await onSave({
        ...values,
        guests: Number(values.guests),
        amount: Number(values.amount),
      });
    } catch (error) {
      setError("root.server", {
        message: error instanceof Error ? error.message : "Could not save booking.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)}>
      <div className="form-grid">
        <label>
          Client
          <select {...register("clientId", { required: "Choose a client." })}>
            <option value="">Select a client</option>
            {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
          </select>
        </label>
        <label>
          Event
          <select {...register("eventId", { required: "Choose an event." })}>
            <option value="">Select an event</option>
            {events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
          </select>
        </label>
        <label>
          Booking date
          <input type="date" {...register("date", { required: "Choose a date." })} />
        </label>
        <label>
          Guest count
          <input type="number" min="1" {...register("guests", { valueAsNumber: true, min: 1 })} />
        </label>
        <label>
          Amount (USD)
          <input type="number" min="0" {...register("amount", { valueAsNumber: true, min: 0 })} />
        </label>
        <label>
          Payment
          <select {...register("payment", { required: true })}>
            {["Unpaid", "Partial", "Paid"].map((payment) => <option key={payment}>{payment}</option>)}
          </select>
        </label>
        <label>
          Status
          <select {...register("status", { required: true })}>
            {["Pending", "Confirmed", "Cancelled"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
      <div className="modal-actions">
        <button type="button" className="btnx btnx-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btnx btnx-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save booking"}
        </button>
      </div>
    </form>
  );
}
