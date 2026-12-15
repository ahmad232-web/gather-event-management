import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Plus, Trash2, Users, ArrowRight } from "lucide-react";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import ClientForm from "../../components/forms/ClientForm";
import { shortDate, timeLabel } from "../../utils/formatters";
import useClients from "../../hooks/useClients";

export default function Clients() {
  const navigate = useNavigate();
  const clients = useClients();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  async function saveClient(payload) {
    await clients.saveClient({ id: editing?.id, payload });
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteClient(id) {
    if (
      !window.confirm(
        "Delete this client? Clients linked to events or bookings cannot be deleted.",
      )
    )
      return;
    setActionError("");
    try {
      await clients.deleteClient(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not delete client.",
      );
    }
  }

  function openForm(client = null) {
    setEditing(client);
    setFormOpen(true);
  }

  if (clients.isLoading) return <p>Loading clients...</p>;
  if (clients.error)
    return (
      <p className="form-error" role="alert">
        {clients.error.message}
      </p>
    );

  return (
    <>
      <PageIntro
        eyebrow="RELATIONSHIPS"
        title="Clients"
        description="The people behind your best work."
        action={
          <Button onClick={() => openForm()}>
            <Plus size={17} /> Add client
          </Button>
        }
      />
      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
      <div className="panel mb-4">
        <div className="toolbar border-b-0">
          <SearchBar
            value={clients.search}
            onChange={clients.setSearch}
            placeholder="Find a client by name, company, or email"
          />
          <span className="text-[10px] text-slate-500">
            {clients.rows.length}{" "}
            {clients.rows.length === 1 ? "client" : "clients"}
          </span>
        </div>
      </div>
      <div className="client-grid">
        {clients.visibleRows.map((client) => {
          const events = clients.events.filter(
            (event) => event.clientId === client.id,
          );
          return (
            <article className="panel client-card" key={client.id}>
              <div className="client-card-top">
                <div className="avatar client-avatar">
                  {client.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </div>
                <button
                  className="icon-btn"
                  aria-label={`Delete ${client.name}`}
                  onClick={() => deleteClient(client.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <button
                className="client-name-link"
                onClick={() => navigate(`/clients/${client.id}`)}
              >
                {client.name}
              </button>
              <span className="client-company">{client.company}</span>
              <div className="client-contact">
                <span>{client.email}</span>
                <span>{client.phone}</span>
              </div>
              <div className="client-card-bottom">
                <span>
                  <CalendarDays size={15} />
                  {events.length} events
                </span>
                <button onClick={() => openForm(client)}>
                  Edit profile <ArrowRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!clients.rows.length && (
        <div className="panel">
          <Empty text="No clients match your search." />
        </div>
      )}
      <Pagination
        totalItems={clients.rows.length}
        page={clients.currentPage}
        onChange={clients.setPage}
      />
      <div className="panel list-panel client-events">
        <div className="panel-heading">
          <div>
            <h2>Client activity</h2>
            <p>Upcoming work across your relationships.</p>
          </div>
        </div>
        {clients.upcomingEvents.map((event) => (
          <div className="focus-task" key={event.id}>
            <Users size={17} />
            <div>
              <b>
                {clients.clients.find((client) => client.id === event.clientId)
                  ?.name ?? "Unknown client"}
              </b>
              <small>
                {event.name} · {shortDate(event.date)}
                {timeLabel(event.time) ? ` · ${timeLabel(event.time)}` : ""}
              </small>
            </div>
          </div>
        ))}
      </div>
      {formOpen && (
        <FormModal
          title={`${editing ? "Edit" : "Create"} client`}
          onClose={() => setFormOpen(false)}
        >
          <ClientForm
            key={editing?.id ?? "new-client"}
            initialValues={editing}
            onSave={saveClient}
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
