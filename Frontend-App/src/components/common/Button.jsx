// Shared button styling used by pages and forms to keep actions consistent.
export default function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
}) {
  return (
    <button
      className={`btnx btnx-${variant} cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
