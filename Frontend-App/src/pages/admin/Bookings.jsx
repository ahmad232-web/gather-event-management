import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Plus, Settings2, X } from "lucide-react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import BookingForm from "../../components/forms/BookingForm";
import { longDate, money } from "../../utils/formatters";
import useBookings from "../../hooks/useBookings";

export default function Bookings() {
  const navigate = useNavigate();
  const bookings = useBookings();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  async function saveBooking(payload) {
    await bookings.saveBooking({ id: editing?.id, payload });
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteBooking(id) {
    if (!window.confirm("Delete this booking?")) return;
    setActionError("");
    try {
      await bookings.deleteBooking(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not delete booking.",
      );
    }
  }

  function openForm(booking = null) {
    setEditing(booking);
    setFormOpen(true);
  }

  if (bookings.isLoading) return <p>Loading bookings...</p>;
  if (bookings.error)
    return (
      <p className="form-error" role="alert">
        {bookings.error.message}
      </p>
    );

  return (
    <>
      <PageIntro
        eyebrow="COMMERCIAL"
        title="Bookings"
        description="Keep every client commitment and payment in view."
        action={
          <Button onClick={() => openForm()}>
            <Plus size={17} /> New booking
          </Button>
        }
      />
      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
      <div className="booking-summary">
        <div className="panel">
          <small>Confirmed bookings</small>
          <b>
            {
              bookings.bookings.filter(
                (booking) => booking.status === "Confirmed",
              ).length
            }
          </b>
          <span>Ready to deliver</span>
        </div>
        <div className="panel">
          <small>Awaiting payment</small>
          <b>
            {
              bookings.bookings.filter((booking) => booking.payment !== "Paid")
                .length
            }
          </b>
          <span>Follow-up recommended</span>
        </div>
        <div className="panel">
          <small>Booked value</small>
          <b>
            {money(
              bookings.bookings.reduce(
                (sum, booking) => sum + booking.amount,
                0,
              ),
            )}
          </b>
          <span>Across all bookings</span>
        </div>
      </div>
      <div className="panel list-panel">
        <div className="toolbar">
          <div>
            <h2 className="section-title">All bookings</h2>
            <p className="section-caption">Recent client commitments</p>
          </div>
          <div className="toolbar-controls">
            <SearchBar
              value={bookings.search}
              onChange={bookings.setSearch}
              placeholder="Find a booking by client or event"
            />
            <select
              className="select-sm"
              aria-label="Filter bookings by status"
              value={bookings.filter}
              onChange={(event) => bookings.setFilter(event.target.value)}
            >
              {["All statuses", "Pending", "Confirmed", "Cancelled"].map(
                (status) => (
                  <option key={status}>{status}</option>
                ),
              )}
            </select>
          </div>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>CLIENT / EVENT</th>
                <th>BOOKED</th>
                <th>GUESTS</th>
                <th>AMOUNT</th>
                <th>PAYMENT</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {bookings.visibleRows.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <button
                      className="cell-title"
                      onClick={() => navigate(`/bookings/${booking.id}`)}
                    >
                      {bookings.clientName(booking.clientId)}
                      <small>{bookings.eventName(booking.eventId)}</small>
                    </button>
                  </td>
                  <td>{longDate(booking.date)}</td>
                  <td>{booking.guests}</td>
                  <td>{money(booking.amount)}</td>
                  <td>
                    <Badge>{booking.payment}</Badge>
                  </td>
                  <td>
                    <Badge>{booking.status}</Badge>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        title="View booking"
                        onClick={() => navigate(`/bookings/${booking.id}`)}
                      >
                        <ArrowUpRight size={16} />
                      </button>
                      <button
                        title="Edit booking"
                        onClick={() => openForm(booking)}
                      >
                        <Settings2 size={15} />
                      </button>
                      <button
                        title="Delete booking"
                        onClick={() => deleteBooking(booking.id)}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!bookings.rows.length && (
          <Empty text="No bookings match your search." />
        )}
        <Pagination
          totalItems={bookings.rows.length}
          page={bookings.currentPage}
          onChange={bookings.setPage}
        />
      </div>
      {formOpen && (
        <FormModal
          title={`${editing ? "Edit" : "Create"} booking`}
          onClose={() => setFormOpen(false)}
        >
          <BookingForm
            key={editing?.id ?? "new-booking"}
            clients={bookings.clients}
            events={bookings.events}
            initialValues={editing}
            onSave={saveBooking}
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
