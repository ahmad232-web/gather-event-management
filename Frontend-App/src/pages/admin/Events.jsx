import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Plus, Settings2, X } from "lucide-react";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import EventForm from "../../components/forms/EventForm";
import { longDate, timeLabel } from "../../utils/formatters";
import useAdminEvent from "../../hooks/useAdminEvent";

export default function Events() {
  const navigate = useNavigate();
  const events = useAdminEvent();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  async function saveEvent(payload) {
    await events.saveEvent({ id: editing?.id, payload });
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteEvent(id) {
    if (!window.confirm("Delete this event? Events linked to bookings or tasks cannot be deleted.")) return;
    setActionError("");
    try {
      await events.deleteEvent(id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not delete event.");
    }
  }

  function openForm(event = null) {
    setEditing(event);
    setFormOpen(true);
  }

  if (events.isLoading) return <p>Loading events...</p>;
  if (events.error) return <p className="form-error" role="alert">{events.error.message}</p>;

  return (
    <>
      <PageIntro
        eyebrow="YOUR PROGRAM"
        title="Events"
        description="Plan, track, and bring every experience to life."
        action={<Button onClick={() => openForm()}><Plus size={17} /> New event</Button>}
      />
      {actionError && <p className="form-error" role="alert">{actionError}</p>}
      <div className="panel list-panel">
        <div className="toolbar">
          <SearchBar
            value={events.search}
            onChange={events.setSearch}
            placeholder="Find an event by name, client, or venue"
          />
          <div className="toolbar-controls">
            <select className="select-sm" value={events.sort} onChange={(event) => events.setSort(event.target.value)} aria-label="Sort events">
              <option value="date">Date: soonest</option>
              <option value="name">Name: A-Z</option>
            </select>
          </div>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead><tr><th>EVENT</th><th>CLIENT</th><th>DATE</th><th>VENUE</th><th /></tr></thead>
            <tbody>
              {events.visibleRows.map((event) => (
                <tr key={event.id}>
                  <td><button className="cell-title" onClick={() => navigate(`/events/${event.id}`)}>{event.name}</button></td>
                  <td>{events.clients.find((client) => client.id === event.clientId)?.name ?? "Unknown client"}</td>
                  <td>{longDate(event.date)}{timeLabel(event.time) ? ` · ${timeLabel(event.time)}` : ""}</td><td>{event.venue}</td>
                  <td><div className="row-actions">
                    <button title="Open event" onClick={() => navigate(`/events/${event.id}`)}><ArrowUpRight size={16} /></button>
                    <button title="Edit event" onClick={() => openForm(event)}><Settings2 size={15} /></button>
                    <button title="Delete event" onClick={() => deleteEvent(event.id)}><X size={15} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!events.rows.length && <Empty text="No events match your search." />}
        <Pagination totalItems={events.rows.length} page={events.currentPage} onChange={events.setPage} />
        <div className="table-footer">Showing <b>{events.visibleRows.length}</b> of <b>{events.rows.length}</b> matching events</div>
      </div>
      {formOpen && (
        <FormModal title={`${editing ? "Edit" : "Create"} event`} onClose={() => setFormOpen(false)}>
          <EventForm
            key={editing?.id ?? "new-event"}
            clients={events.clients}
            initialValues={editing}
            onSave={saveEvent}
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
