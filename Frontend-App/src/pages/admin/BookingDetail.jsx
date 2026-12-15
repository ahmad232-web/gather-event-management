import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Settings2 } from "lucide-react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import BookingForm from "../../components/forms/BookingForm";
import useBookings from "../../hooks/useBookings";
import { money, shortDate } from "../../utils/formatters";

export default function BookingDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const bookings = useBookings();
  const [formOpen, setFormOpen] = useState(false);
  const booking = bookings.bookings.find((item) => item.id === id);

  if (bookings.isLoading) return <p>Loading booking...</p>;
  if (bookings.error)
    return (
      <p className="form-error" role="alert">
        {bookings.error.message}
      </p>
    );
  if (!booking) {
    return (
      <>
        <Button variant="secondary" onClick={() => navigate("/bookings")}>
          ← Back to bookings
        </Button>
        <Empty text="This booking could not be found." />
      </>
    );
  }

  return (
    <>
      <button className="back-link" onClick={() => navigate("/bookings")}>
        ← All bookings
      </button>
      <PageIntro
        eyebrow="BOOKING RECORD"
        title={bookings.clientName(booking.clientId)}
        description={bookings.eventName(booking.eventId)}
        action={
          <>
            <Badge>{booking.status}</Badge>
            <Button variant="secondary" onClick={() => setFormOpen(true)}>
              <Settings2 size={16} /> Edit booking
            </Button>
          </>
        }
      />
      <div className="booking-summary">
        <div className="panel">
          <small>Booked value</small>
          <b>{money(booking.amount)}</b>
          <span>{booking.payment} payment</span>
        </div>
        <div className="panel">
          <small>Guest count</small>
          <b>{booking.guests}</b>
          <span>Expected attendees</span>
        </div>
        <div className="panel">
          <small>Booking date</small>
          <b>{shortDate(booking.date)}</b>
          <span>{booking.date.split("-")[0]}</span>
        </div>
      </div>
      <article className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>Booking overview</h2>
            <p>Client commitment and payment status.</p>
          </div>
          <Badge>{booking.payment}</Badge>
        </div>
        <div className="detail-info">
          <div>
            <small>Client</small>
            <b>{bookings.clientName(booking.clientId)}</b>
          </div>
          <div>
            <small>Event</small>
            <b>{bookings.eventName(booking.eventId)}</b>
          </div>
          <div>
            <small>Guests</small>
            <b>{booking.guests}</b>
          </div>
          <div>
            <small>Amount</small>
            <b>{money(booking.amount)}</b>
          </div>
        </div>
      </article>
      {formOpen && (
        <FormModal title="Edit booking" onClose={() => setFormOpen(false)}>
          <BookingForm
            key={booking.id}
            clients={bookings.clients}
            events={bookings.events}
            initialValues={booking}
            onSave={(payload) =>
              bookings
                .saveBooking({ id: booking.id, payload })
                .then(() => setFormOpen(false))
            }
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
