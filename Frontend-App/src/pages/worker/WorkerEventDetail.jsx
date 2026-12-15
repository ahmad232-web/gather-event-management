import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, CheckSquare, Clock3, MapPin } from "lucide-react";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import PageIntro from "../../components/common/PageIntro";
import Stat from "../../components/common/Stat";
import useWorkerEvents from "../../hooks/useWorkerEvents";
import useWorkerTasks from "../../hooks/useWorkerTasks";
import { dateKey, shortDate, timeLabel } from "../../utils/formatters";

export default function EventDetail({ userId = "" }) {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const events = useWorkerEvents({ role: "worker", userId });
  const tasks = useWorkerTasks({ role: "worker", userId });
  const event = events.events.find((item) => item.id === id);

  if (events.isLoading || tasks.isLoading) return <p>Loading event...</p>;
  if (events.error || tasks.error) {
    const error = events.error || tasks.error;
    return <p className="form-error" role="alert">{error.message}</p>;
  }
  if (!event) {
    return <><Button variant="secondary" onClick={() => navigate("/events")}>← Back to events</Button><Empty text="This event could not be found." /></>;
  }

  const eventTasks = tasks.tasks.filter((task) => task.eventId === event.id);

  return (
    <>
      <button className="back-link" onClick={() => navigate("/events")}>← All events</button>
      <PageIntro
        eyebrow="EVENT DETAILS"
        title={event.name}
        description={`Assigned event · ${event.venue}`}
      />
      <div className="detail-stats">
        <Stat icon={<CalendarDays />} label="Event date" value={shortDate(event.date)} change={dateKey(event.date)?.slice(0, 4) ?? "—"} sub="Scheduled date" />
        <Stat icon={<Clock3 />} label="Event time" value={timeLabel(event.time) || "Not set"} change="Local time" sub="Scheduled start" />
        <Stat icon={<MapPin />} label="Venue" value={event.venue || "Not set"} change="Location" sub="Event venue" />
      </div>
      <article className="panel task-panel">
        <div className="panel-heading">
          <div><h2>Preparation tasks</h2><p>{eventTasks.filter((task) => task.status === "COMPLETED" || task.status === "Completed").length} of {eventTasks.length} complete</p></div>
        </div>
        {eventTasks.map((task) => (
          <div className="focus-task" key={task.id}>
            <CheckSquare size={18} />
            <div><b>{task.description ?? task.title}</b><small>Due {shortDate(task.due)}</small></div>
            <Badge>{task.status}</Badge>
          </div>
        ))}
        {!eventTasks.length && <Empty text="No preparation tasks are assigned to this event." />}
      </article>
    </>
  );
}
