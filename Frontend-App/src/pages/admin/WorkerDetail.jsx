import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../../components/common/Button";
import Empty from "../../components/common/Empty";
import FormModal from "../../components/common/FormModal";
import PageIntro from "../../components/common/PageIntro";
import WorkerForm from "../../components/forms/WorkerForm";
import useWorkers from "../../hooks/useWorkers";

export default function WorkerDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const workers = useWorkers();
  const [formOpen, setFormOpen] = useState(false);
  const worker = workers.workers.find((item) => item.id === id);

  if (workers.isLoading) return <p>Loading worker...</p>;
  if (workers.error) return <p className="form-error" role="alert">{workers.error.message}</p>;
  if (!worker) {
    return <><Button variant="secondary" onClick={() => navigate("/workers")}>← Back to workers</Button><Empty text="This worker could not be found." /></>;
  }

  return (
    <>
      <button className="back-link" onClick={() => navigate("/workers")}>← All workers</button>
      <PageIntro eyebrow="WORKER PROFILE" title={worker.name} description={worker.hasLogin ? "Worker login account linked. Leave password blank to keep it, or enter a new password." : "No login account linked. Set a password while editing to create and link a worker login."} action={<Button variant="secondary" onClick={() => setFormOpen(true)}>Edit worker</Button>} />
      <article className="panel table-panel detail-info">
        <div><small>Email</small><b>{worker.email}</b></div>
        <div><small>Phone</small><b>{worker.phone || "—"}</b></div>
      </article>
      {formOpen && <FormModal title="Edit worker" onClose={() => setFormOpen(false)}>
        <WorkerForm key={worker.id} initialValues={worker} onSave={(payload) => workers.saveWorker({ id: worker.id, payload }).then(() => setFormOpen(false))} onClose={() => setFormOpen(false)} />
      </FormModal>}
    </>
  );
}
