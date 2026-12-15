import { useForm } from "react-hook-form";

export default function WorkerForm({ initialValues, onSave, onClose }) {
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
      label: "",
      password: "",
      ...initialValues,
    },
  });

  async function submit(values) {
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        label: values.label.trim(),
      };
      if (values.password) payload.password = values.password;
      await onSave(payload);
    } catch (error) {
      setError("root.server", {
        message: error instanceof Error ? error.message : "Could not save worker.",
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
          Label / role
          <input
            {...register("label", {
              maxLength: {
                value: 80,
                message: "Worker label must be 80 characters or fewer.",
              },
            })}
            placeholder="e.g. Photographer"
          />
        </label>
        <label className="span-2">
          Password (optional)
          <input
            type="password"
            autoComplete="new-password"
            {...register("password", {
              validate: (value) =>
                !value ||
                value.length >= 6 ||
                "Password must be at least 6 characters.",
            })}
          />
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Set a password to create or update the worker login. Leave it blank to keep
        the current password or save a profile without a login.
      </p>
      {errors.root?.server && <p className="form-error" role="alert">{errors.root.server.message}</p>}
      <div className="modal-actions">
        <button type="button" className="btnx btnx-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btnx btnx-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save worker"}
        </button>
      </div>
    </form>
  );
}
