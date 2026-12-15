import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckSquare,
  Clock3,
  MapPin,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import PageIntro from "../../components/common/PageIntro";
import Stat from "../../components/common/Stat";
import {
  dateKey,
  longDate,
  shortDate,
  timeLabel,
} from "../../utils/formatters";
import { todayLabel } from "../../utils/workspace";
import useWorkerDashboard from "../../hooks/useWorkerDashboard";

export default function Dashboard({ userId = "" }) {
  const navigate = useNavigate();
  const workspace = useWorkerDashboard({ userId });

  if (workspace.isLoading) return <p>Loading dashboard...</p>;
  if (workspace.error) {
    return (
      <p className="form-error" role="alert">
        {workspace.error.message}
      </p>
    );
  }

  const {
    upcoming,
    nearTerm,
    next,
    daysUntil,
    completedTasks,
    incompleteTasks,
    data,
    eventName,
  } = workspace;

  return (
    <>
      <PageIntro
        eyebrow={todayLabel}
        title="Your operations"
        description="Your upcoming events, crew commitments, and next moves."
        action={
          <Button variant="secondary" onClick={() => navigate("/calendar")}>
            <CalendarDays size={16} /> Open calendar
          </Button>
        }
      />
      {next && (
        <section className="spotlight">
          <div className="spotlight-main">
            <div className="spotlight-eyebrow">
              <span className="live-pip" /> NEXT ON YOUR SCHEDULE <i />
            </div>
            <div className="spotlight-title">{next.name}</div>
            <div className="spotlight-meta">
              <span>
                <CalendarDays size={15} />
                {longDate(next.date)}
              </span>
              {timeLabel(next.time) && (
                <span>
                  <Clock3 size={15} />
                  {timeLabel(next.time)}
                </span>
              )}
              <span>
                <MapPin size={15} />
                {next.venue || "Venue not provided"}
              </span>
            </div>
            <button
              className="spotlight-link"
              onClick={() => navigate(`/events/${next.id}`)}
            >
              Open event brief <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="spotlight-countdown">
            <span>EVENT IN</span>
            <b>{daysUntil.toString().padStart(2, "0")}</b>
            <small>days</small>
            <span className="countdown-rule" />
            <small>{next.venue || "Venue not provided"}</small>
          </div>
        </section>
      )}
      <section className="stat-grid">
        <Stat
          icon={<CalendarDays />}
          label="Assigned events"
          value={String(data.events.length).padStart(2, "0")}
          change="Linked to your tasks"
          sub="across your schedule"
        />
        <Stat
          icon={<CalendarDays />}
          label="Upcoming events"
          value={String(upcoming.length).padStart(2, "0")}
          change={`${nearTerm.length} in the next 30 days`}
          sub="on your run of show"
        />
        <Stat
          icon={<CheckSquare />}
          label="Assigned tasks"
          value={String(data.tasks.length).padStart(2, "0")}
          change={`${completedTasks.length} completed`}
          sub="tasks assigned to your account"
        />
        <Stat
          icon={<CheckSquare />}
          label="Tasks to complete"
          value={String(incompleteTasks.length).padStart(2, "0")}
          change="Still in progress"
          sub="across your assigned events"
        />
      </section>
      <section className="dashboard-grid">
        <article className="panel status-panel">
          <div className="panel-heading">
            <div>
              <h2>Event overview</h2>
              <p>Where your assigned events stand.</p>
            </div>
          </div>
          <div className="status-total">
            <b>{data.events.length}</b>
            <span>assigned events</span>
          </div>
          <div className="status-bars">
            {[
              { label: "Upcoming", count: upcoming.length, bar: "progress-planned" },
              {
                label: "Next 30 days",
                count: nearTerm.length,
                bar: "progress-in-progress",
              },
              {
                label: "Past",
                count: Math.max(0, data.events.length - upcoming.length),
                bar: "progress-completed",
              },
            ].map(({ label, count, bar }) => (
              <div className="status-row" key={label}>
                <span>{label}</span>
                <div className="progress-track">
                  <i
                    className={bar}
                    style={{
                      width: `${data.events.length ? (count / data.events.length) * 100 : 0}%`,
                    }}
                  />
                </div>
                <b>{count}</b>
              </div>
            ))}
          </div>
          <button className="subtle-link" onClick={() => navigate("/events")}>
            View assigned events <ArrowRight size={15} />
          </button>
        </article>
        <article className="panel task-panel">
          <div className="panel-heading">
            <div>
              <h2>Task progress</h2>
              <p>
                {completedTasks.length} of {data.tasks.length} assigned tasks
                complete.
              </p>
            </div>
          </div>
          <div className="task-progress">
            <span
              style={{
                width: `${data.tasks.length ? (completedTasks.length / data.tasks.length) * 100 : 0}%`,
              }}
            />
          </div>
          {incompleteTasks.slice(0, 4).map((task) => (
            <div className="focus-task" key={task.id}>
              <span className="task-dot" />
              <div>
                <b>{task.description ?? task.title}</b>
                <small>
                  {eventName(task.eventId)} · Due {shortDate(task.due)}
                </small>
              </div>
              <Badge>{task.priority}</Badge>
            </div>
          ))}
          {!data.tasks.length && <Empty text="No tasks assigned yet." />}
        </article>
      </section>
      <section className="lower-grid">
        <article className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming events</h2>
              <p>Your next moments, all in one place.</p>
            </div>
            <button
              className="subtle-link"
              onClick={() => navigate("/calendar")}
            >
              Calendar <ArrowRight size={15} />
            </button>
          </div>
          {upcoming.slice(0, 4).map((event) => (
            <div
              className="upcoming-row"
              key={event.id}
              onClick={() => navigate(`/events/${event.id}`)}
            >
              <div className="date-tile">
                <b>
                  {new Date(`${dateKey(event.date)}T12:00:00Z`)
                    .getDate()
                    .toString()
                    .padStart(2, "0")}
                </b>
                <span>
                  {new Date(`${dateKey(event.date)}T12:00:00Z`)
                    .toLocaleString("en", { month: "short", timeZone: "UTC" })
                    .toUpperCase()}
                </span>
              </div>
              <div className="upcoming-info">
                <b>{event.name}</b>
                <span>
                  <MapPin size={13} /> {event.venue || "Venue not provided"}
                  {timeLabel(event.time) && (
                    <>
                      {" · "}
                      <Clock3 size={13} /> {timeLabel(event.time)}
                    </>
                  )}
                </span>
              </div>
              <ArrowRight className="row-arrow" size={16} />
            </div>
          ))}
          {!upcoming.length && <Empty text="No upcoming events assigned." />}
        </article>
        <article className="panel task-panel">
          <div className="panel-heading">
            <div>
              <h2>Your assigned tasks</h2>
              <p>Task progress for your events.</p>
            </div>
            <button className="subtle-link" onClick={() => navigate("/tasks")}>
              See all <ArrowRight size={15} />
            </button>
          </div>
          {data.tasks.slice(0, 4).map((task) => (
            <div className="focus-task" key={task.id}>
              <CheckSquare size={17} />
              <div>
                <b>{task.description ?? task.title}</b>
                <small>
                  {eventName(task.eventId)} · Due {shortDate(task.due)}
                </small>
              </div>
              <Badge>{task.status}</Badge>
            </div>
          ))}
          {!data.tasks.length && <Empty text="No tasks assigned yet." />}
        </article>
      </section>
    </>
  );
}
