import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  CircleDollarSign,
  Clock3,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import PageIntro from "../../components/common/PageIntro";
import Stat from "../../components/common/Stat";
import { longDate, money, shortDate, timeLabel } from "../../utils/formatters";
import { todayLabel } from "../../utils/workspace";
import useAdminDashboard from "../../hooks/useAdminDashboard";

export default function Dashboard() {
  const navigate = useNavigate();
  const workspace = useAdminDashboard();
  const {
    upcoming,
    nearTerm,
    activeBookings,
    unpaidBookings,
    next,
    daysUntil,
    completedTasks,
    incompleteTasks,
    recentBookings,
  } = workspace;
  const { data, dashboard, clientName, eventName } = workspace;
  const onNavigate = navigate;
  const onCreate = (kind) =>
    navigate(kind === "event" ? "/events" : `/${kind}s`);

  if (workspace.isLoading) return <p>Loading dashboard...</p>;
  if (workspace.error) {
    return <p className="form-error" role="alert">{workspace.error.message}</p>;
  }

  return (
    <>
      <PageIntro
        eyebrow={todayLabel}
        title="Good morning, Ahmad"
        description="Your live events, crew commitments, and next moves."
        action={
          <Button onClick={() => onCreate("event")}>
          <Plus size={17} /> Manage events
          </Button>
        }
      />
      {next && (
        <section className="spotlight">
          <div className="spotlight-main">
            <div className="spotlight-eyebrow">
              <span className="live-pip" /> NEXT ON THE RUN OF SHOW <i />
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
                {next.venue}
              </span>
            </div>
            <button
              className="spotlight-link"
              onClick={() => onNavigate(`/events/${next.id}`)}
            >
              Open event brief <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="spotlight-countdown">
            <span>DOORS IN</span>
            <b>{daysUntil.toString().padStart(2, "0")}</b>
            <small>days</small>
            <span className="countdown-rule" />
            <small>{clientName(next.clientId)}</small>
          </div>
        </section>
      )}
      <section className="stat-grid">
        <Stat
          icon={<CalendarDays />}
          label="Total events"
          value={String(data.events.length).padStart(2, "0")}
          change="Scheduled"
          sub="across the portfolio"
        />
        <Stat
          icon={<Clock3 />}
          label="Upcoming events"
          value={String(nearTerm.length).padStart(2, "0")}
          change="Next 30 days"
          sub="on the run of show"
        />
        <Stat
          icon={<CircleDollarSign />}
          label="Active bookings"
          value={String(activeBookings).padStart(2, "0")}
          change={`${unpaidBookings} need follow-up`}
          sub="pending or partial payment"
        />
        <Stat
          icon={<Users />}
          label="Client accounts"
          value={String(data.clients.length).padStart(2, "0")}
          change="Relationship base"
          sub="across current programs"
        />
      </section>
      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Event activity</h2>
              <p>Events created in your workspace.</p>
            </div>
            <span className="select-sm">Last 6 months</span>
          </div>
          <div className="chart-key">
            <span />
            <b>Events created</b>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dashboard.chart}
                margin={{ top: 12, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="eventsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#217c70" stopOpacity={0.17} />
                    <stop offset="95%" stopColor="#217c70" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#edf0ed" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#8b948e", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#8b948e", fontSize: 12 }}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#217c70"
                  strokeWidth={2.5}
                  fill="url(#eventsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footer">
            <span>
              <b>{dashboard.eventsThisYear}</b> events this year
            </span>
            {dashboard.growthPercent === null ? (
              <span>No prior-year comparison</span>
            ) : (
              <span className={dashboard.growthPercent >= 0 ? "positive" : ""}>
                {dashboard.growthPercent >= 0 ? (
                  <ArrowUpRight size={15} />
                ) : (
                  <ArrowDownRight size={15} />
                )}{" "}
                {Math.abs(dashboard.growthPercent)}%{" "}
                <span>compared to last year</span>
              </span>
            )}
          </div>
        </article>
        <article className="panel status-panel">
          <div className="panel-heading">
            <div>
              <h2>Event overview</h2>
              <p>Where every plan stands.</p>
            </div>
          </div>
          <div className="status-total">
            <b>{data.events.length}</b>
            <span>total events</span>
          </div>
          <div className="status-bars">
            {[
              { label: "Upcoming", count: upcoming.length, bar: "progress-planned" },
              { label: "Next 30 days", count: nearTerm.length, bar: "progress-in-progress" },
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
          <button className="subtle-link" onClick={() => onNavigate("/events")}>
            View all events <ArrowRight size={15} />
          </button>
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
              onClick={() => onNavigate("/events")}
            >
              All events <ArrowRight size={15} />
            </button>
          </div>
          {upcoming.slice(0, 4).map((event) => (
            <div
              className="upcoming-row"
              key={event.id}
              onClick={() => onNavigate(`/events/${event.id}`)}
            >
              <div className="date-tile">
                <b>
                  {new Date(`${event.date}T12:00:00`)
                    .getDate()
                    .toString()
                    .padStart(2, "0")}
                </b>
                <span>
                  {new Date(`${event.date}T12:00:00`)
                    .toLocaleString("en", { month: "short" })
                    .toUpperCase()}
                </span>
              </div>
              <div className="upcoming-info">
                <b>{event.name}</b>
                <span>
                  {clientName(event.clientId)} <i /> <MapPin size={13} />
                  {event.venue}
                  {timeLabel(event.time) && (
                    <>
                      <i /> <Clock3 size={13} /> {timeLabel(event.time)}
                    </>
                  )}
                </span>
              </div>
              <ArrowRight className="row-arrow" size={16} />
            </div>
          ))}
          {!upcoming.length && <Empty text="No upcoming events yet." />}
        </article>
        <article className="panel task-panel">
          <div className="panel-heading">
            <div>
              <h2>Tasks to focus on</h2>
              <p>
                {
                  completedTasks.length
                }{" "}
                of {data.tasks.length} preparation tasks complete.
              </p>
            </div>
            <button
              className="subtle-link"
              onClick={() => onNavigate("/tasks")}
            >
              See all <ArrowRight size={15} />
            </button>
          </div>
          <div className="task-progress">
            <span
              style={{
                width: `${data.tasks.length ? (completedTasks.length / data.tasks.length) * 100 : 0}%`,
              }}
            />
          </div>
          {incompleteTasks
            .slice(0, 4)
            .map((task) => (
              <div className="focus-task" key={task.id}>
                <span className="task-dot" />
                <div>
                  <b>{task.title}</b>
                  <small>
                    {eventName(task.eventId)} · Due {shortDate(task.due)}
                  </small>
                </div>
                <span
                  className={`priority priority-${task.priority.toLowerCase()}`}
                >
                  {task.priority}
                </span>
              </div>
            ))}
        </article>
      </section>
      <section className="panel table-panel recent-bookings">
        <div className="panel-heading">
          <div>
            <h2>Recent booking activity</h2>
            <p>New client commitments and their payment status.</p>
          </div>
          <button
            className="subtle-link"
            onClick={() => onNavigate("/bookings")}
          >
            All bookings <ArrowRight size={15} />
          </button>
        </div>
        {recentBookings
          .map((booking) => (
            <div className="focus-task" key={booking.id}>
              <CircleDollarSign size={17} />
              <div>
                <b>
                  {clientName(booking.clientId)} · {eventName(booking.eventId)}
                </b>
                <small>
                  Booked {shortDate(booking.date)} · {money(booking.amount)}
                </small>
              </div>
              <Badge>{booking.payment}</Badge>
            </div>
          ))}
      </section>
      <section className="quick-row">
        <div>
          <b>Keep the momentum going</b>
          <span>Small wins add up to a great event.</span>
        </div>
        <Button variant="secondary" onClick={() => onCreate("booking")}>
          <CalendarPlus size={16} /> View bookings
        </Button>
        <Button variant="secondary" onClick={() => onCreate("task")}>
          <Plus size={16} /> View tasks
        </Button>
      </section>
    </>
  );
}
