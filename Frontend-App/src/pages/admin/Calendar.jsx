import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { Plus } from "lucide-react";
import Button from "../../components/common/Button";
import PageIntro from "../../components/common/PageIntro";
import useAdminEvent from "../../hooks/useAdminEvent";
import { today } from "../../utils/workspace";
import { dateKey, timeLabel } from "../../utils/formatters";

export default function Calendar() {
  const navigate = useNavigate();
  const events = useAdminEvent();

  if (events.isLoading) return <p>Loading calendar...</p>;
  if (events.error)
    return (
      <p className="form-error" role="alert">
        {events.error.message}
      </p>
    );

  return (
    <>
      <PageIntro
        eyebrow="SCHEDULE"
        title="Calendar"
        description="See the season at a glance and open any event for details."
        action={<Button onClick={() => navigate("/events")}><Plus size={17} /> Add event</Button>}
      />
      <div className="panel calendar-panel">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          initialDate={today}
          height="auto"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,dayGridWeek",
          }}
          events={events.events.map((event) => ({
            id: event.id,
            title: event.name,
            start: timeLabel(event.time)
              ? `${dateKey(event.date)}T${event.time}`
              : dateKey(event.date),
            allDay: !timeLabel(event.time),
            backgroundColor: "#217c70",
            borderColor: "transparent",
          }))}
          eventClick={(info) => navigate(`/events/${info.event.id}`)}
          dayMaxEvents
          eventDisplay="block"
          eventTimeFormat={{ hour: "numeric", minute: "2-digit" }}
        />
      </div>
    </>
  );
}
