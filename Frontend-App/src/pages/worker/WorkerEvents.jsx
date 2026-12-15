import { useNavigate } from "react-router-dom";
import Empty from "../../components/common/Empty";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import { longDate, timeLabel } from "../../utils/formatters";
import useWorkerEvents from "../../hooks/useWorkerEvents";

export default function Events({ userId = "" }) {
  const navigate = useNavigate();
  const events = useWorkerEvents({ role: "worker", userId });

  if (events.isLoading) return <p>Loading events...</p>;
  if (events.error) return <p className="form-error" role="alert">{events.error.message}</p>;

  return (
    <>
      <PageIntro
        eyebrow="YOUR PROGRAM"
        title="Events"
        description="Review the events connected to your assigned work."
      />
      <div className="panel list-panel">
        <div className="toolbar">
          <SearchBar
            value={events.search}
            onChange={events.setSearch}
            placeholder="Find an event by name or venue"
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
            <thead><tr><th>EVENT</th><th>DATE</th><th>VENUE</th></tr></thead>
            <tbody>
              {events.visibleRows.map((event) => (
                <tr key={event.id}>
                  <td><button className="cell-title" onClick={() => navigate(`/events/${event.id}`)}>{event.name}</button></td>
                  <td>{longDate(event.date)}{timeLabel(event.time) ? ` · ${timeLabel(event.time)}` : ""}</td>
                  <td>{event.venue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!events.rows.length && <Empty text="No events match your search." />}
        <Pagination totalItems={events.rows.length} page={events.currentPage} onChange={events.setPage} />
        <div className="table-footer">Showing <b>{events.visibleRows.length}</b> of <b>{events.rows.length}</b> matching events</div>
      </div>
    </>
  );
}
