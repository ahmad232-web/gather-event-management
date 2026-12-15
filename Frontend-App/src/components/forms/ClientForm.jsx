import { useForm } from "react-hook-form";

export default function ClientForm({ initialValues, onSave, onClose }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      ...initialValues,
    },
  });

  async function submit(values) {
    try {
      await onSave({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
      });
    } catch (error) {
      setError("root.server", {
        message: error instanceof Error ? error.message : "Could not save client.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)}>
      <div className="form-grid">
        <label className="span-2">
          Full name
          <input {...register("name", { required: "Enter a name." })} />
        </label>
        <label>
          Email
          <input type="email" {...register("email", { required: "Enter an email." })} />
        </label>
        <label>
          Phone
          <input {...register("phone", { required: "Enter a phone number." })} />
        </label>
        <label className="span-2">
          Address
          <textarea {...register("address", { required: "Enter an address." })} />
        </label>
      </div>
      {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
      <div className="modal-actions">
        <button type="button" className="btnx btnx-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btnx btnx-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save client"}
        </button>
      </div>
    </form>
  );
}
