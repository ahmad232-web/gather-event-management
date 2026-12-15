import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, CheckSquare, CircleDollarSign, Clock3, Settings2 } from "lucide-react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import Stat from "../../components/common/Stat";
import EventForm from "../../components/forms/EventForm";
import useBookings from "../../hooks/useBookings";
import useAdminEvent from "../../hooks/useAdminEvent";
import useAdminTask from "../../hooks/useAdminTask";
import { dateKey, money, shortDate, timeLabel } from "../../utils/formatters";

export default function EventDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const events = useAdminEvent();
  const bookings = useBookings();
  const tasks = useAdminTask();
  const [formOpen, setFormOpen] = useState(false);
  const event = events.events.find((item) => item.id === id);

  if (events.isLoading || bookings.isLoading || tasks.isLoading) return <p>Loading event...</p>;
  if (events.error || bookings.error || tasks.error) {
    const error = events.error || bookings.error || tasks.error;
    return <p className="form-error" role="alert">{error.message}</p>;
  }
  if (!event) {
    return <><Button variant="secondary" onClick={() => navigate("/events")}>← Back to events</Button><Empty text="This event could not be found." /></>;
  }

  const eventTasks = tasks.tasks.filter((task) => task.eventId === event.id);
  const eventBookings = bookings.bookings.filter((booking) => booking.eventId === event.id);
  const clientName =
    events.clients.find((client) => client.id === event.clientId)?.name ??
    "Unknown client";

  return (
    <>
      <button className="back-link" onClick={() => navigate("/events")}>← All events</button>
      <PageIntro eyebrow="EVENT DETAILS" title={event.name} description={`${clientName} · ${event.venue}`} action={<Button variant="secondary" onClick={() => setFormOpen(true)}><Settings2 size={16} /> Edit event</Button>} />
      <div className="detail-stats">
        <Stat icon={<CalendarDays />} label="Event date" value={shortDate(event.date)} change={dateKey(event.date)?.slice(0, 4) ?? "—"} sub="Scheduled date" />
        <Stat icon={<Clock3 />} label="Event time" value={timeLabel(event.time) || "Not set"} change="Local time" sub="Scheduled start" />
        <Stat icon={<CircleDollarSign />} label="Bookings" value={String(eventBookings.length)} change="Linked" sub="Client commitments" />
        <Stat icon={<CheckSquare />} label="Tasks" value={String(eventTasks.length)} change={`${eventTasks.filter((task) => task.status === "COMPLETED" || task.status === "Completed").length} complete`} sub="Preparation tasks" />
      </div>
      <div className="lower-grid">
        <article className="panel table-panel">
          <div className="panel-heading"><div><h2>Bookings</h2><p>{eventBookings.length} linked to this event</p></div></div>
          {eventBookings.map((booking) => (
            <div className="focus-task" key={booking.id}><CircleDollarSign size={18} /><div><b>{bookings.clientName(booking.clientId)} · {money(booking.amount)}</b><small>{booking.guests} guests · {booking.payment} payment</small></div><Badge>{booking.status}</Badge></div>
          ))}
        </article>
        <article className="panel task-panel">
          <div className="panel-heading"><div><h2>Preparation tasks</h2><p>{eventTasks.filter((task) => task.status === "COMPLETED" || task.status === "Completed").length} of {eventTasks.length} complete</p></div></div>
          {eventTasks.map((task) => (
            <div className="focus-task" key={task.id}><CheckSquare size={18} /><div><b>{task.description ?? task.title}</b><small>{task.owner ? `${task.owner} · ` : ""}Due {shortDate(task.due)}</small></div><Badge>{task.status}</Badge></div>
          ))}
        </article>
      </div>
      {formOpen && <FormModal title="Edit event" onClose={() => setFormOpen(false)}>
        <EventForm key={event.id} clients={events.clients} initialValues={event} onSave={(payload) => events.saveEvent({ id: event.id, payload }).then(() => setFormOpen(false))} onClose={() => setFormOpen(false)} />
      </FormModal>}
    </>
  );
}
