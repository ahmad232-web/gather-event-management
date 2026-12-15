import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Plus, Settings2, X } from "lucide-react";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import WorkerForm from "../../components/forms/WorkerForm";
import useWorkers from "../../hooks/useWorkers";

export default function Workers() {
  const navigate = useNavigate();
  const workers = useWorkers();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  async function saveWorker(payload) {
    await workers.saveWorker({ id: editing?.id, payload });
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteWorker(id) {
    if (!window.confirm("Delete this worker?")) return;
    setActionError("");
    try {
      await workers.deleteWorker(id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not delete worker.",
      );
    }
  }

  function openForm(worker = null) {
    setEditing(worker);
    setFormOpen(true);
  }

  if (workers.isLoading) return <p>Loading workers...</p>;
  if (workers.error)
    return (
      <p className="form-error" role="alert">
        {workers.error.message}
      </p>
    );

  return (
    <>
      <PageIntro
        eyebrow="TEAM"
        title="Workers"
        description="Manage the people delivering each event and set their login passwords."
        action={
          <Button onClick={() => openForm()}>
            <Plus size={17} /> Add worker
          </Button>
        }
      />
      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
      <div className="panel list-panel">
        <div className="toolbar">
          <SearchBar
            value={workers.search}
            onChange={workers.setSearch}
            placeholder="Find a worker by name, email, or phone"
          />
          <span className="text-[10px] text-slate-500">
            {workers.rows.length} {workers.rows.length === 1 ? "worker" : "workers"}
          </span>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>WORKER</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>LOGIN</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {workers.visibleRows.map((worker) => (
                <tr key={worker.id}>
                  <td>
                    <button
                      className="cell-title"
                      onClick={() => navigate(`/workers/${worker.id}`)}
                    >
                      {worker.name}
                    </button>
                  </td>
                  <td>{worker.email}</td>
                  <td>{worker.phone}</td>
                  <td>{worker.hasLogin ? "Linked" : "Not linked"}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        title="View worker"
                        onClick={() => navigate(`/workers/${worker.id}`)}
                      >
                        <ArrowUpRight size={16} />
                      </button>
                      <button
                        title="Edit worker"
                        onClick={() => openForm(worker)}
                      >
                        <Settings2 size={15} />
                      </button>
                      <button
                        title="Delete worker"
                        onClick={() => deleteWorker(worker.id)}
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
        {!workers.rows.length && <Empty text="No workers found." />}
        <Pagination
          totalItems={workers.rows.length}
          page={workers.currentPage}
          onChange={workers.setPage}
        />
      </div>
      {formOpen && (
        <FormModal
          title={`${editing ? "Edit" : "Create"} worker`}
          onClose={() => setFormOpen(false)}
        >
          <WorkerForm
            key={editing?.id ?? "new-worker"}
            initialValues={editing}
            onSave={saveWorker}
            onClose={() => setFormOpen(false)}
          />
        </FormModal>
      )}
    </>
  );
}
