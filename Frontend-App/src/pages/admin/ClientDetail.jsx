import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, CircleDollarSign, Settings2 } from "lucide-react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import ClientForm from "../../components/forms/ClientForm";
import useClients from "../../hooks/useClients";
import { money, shortDate, timeLabel } from "../../utils/formatters";

export default function ClientDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const clients = useClients();
  const [formOpen, setFormOpen] = useState(false);
  const client = clients.clients.find((item) => item.id === id);

  if (clients.isLoading) return <p>Loading client...</p>;
  if (clients.error)
    return (
      <p className="form-error" role="alert">
        {clients.error.message}
      </p>
    );
  if (!client) {
    return (
      <>
        <Button variant="secondary" onClick={() => navigate("/clients")}>
          ← Back to clients
        </Button>
        <Empty text="This client could not be found." />
      </>
    );
  }

  const events = clients.events.filter((event) => event.clientId === client.id);
  const bookings = clients.bookings.filter(
    (booking) => booking.clientId === client.id,
  );

  return (
    <>
      <button className="back-link" onClick={() => navigate("/clients")}>
        ← All clients
      </button>
      <PageIntro
        eyebrow="CLIENT PROFILE"
        title={client.name}
        description={client.company}
        action={
          <Button variant="secondary" onClick={() => setFormOpen(true)}>
            <Settings2 size={16} /> Edit client
          </Button>
        }
      />
      <div className="client-contact detail-contact">
        <span>{client.email}</span>
        <span>{client.phone}</span>
        {client.address && <span>{client.address}</span>}
      </div>
      <div className="lower-grid">
        <article className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h2>Events</h2>
              <p>{events.length} events with this client.</p>
            </div>
          </div>
          {events.map((event) => (
            <div className="focus-task" key={event.id}>
              <CalendarDays size={17} />
              <div>
                <b>{event.name}</b>
                <small>
                  {shortDate(event.date)}
                  {timeLabel(event.time) ? ` · ${timeLabel(event.time)}` : ""} ·{" "}
                  {event.venue}
                </small>
              </div>
            </div>
          ))}
        </article>
        <article className="panel task-panel">
          <div className="panel-heading">
            <div>
              <h2>Bookings</h2>
              <p>{bookings.length} client commitments.</p>
            </div>
          </div>
          {bookings.map((booking) => (
            <div className="focus-task" key={booking.id}>
              <CircleDollarSign size={17} />
              <div>
                <b>
                  {clients.events.find((event) => event.id === booking.eventId)
                    ?.name ?? "Unknown event"}
                </b>
                <small>
                  {money(booking.amount)} · {booking.payment}
                </small>
              </div>
              <Badge>{booking.status}</Badge>
            </div>
          ))}
        </article>
      </div>
      {formOpen && (
        <FormModal title="Edit client" onClose={() => setFormOpen(false)}>
          <ClientForm
            key={client.id}
            initialValues={client}
            onSave={(payload) =>
              clients
                .saveClient({ id: client.id, payload })
                .then(() => setFormOpen(false))
            }
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
