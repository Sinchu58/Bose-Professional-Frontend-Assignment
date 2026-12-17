import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export default function ToastNotification({ toast, onDismiss }) {
  if (!toast) return null;

  const Icon =
    toast.type === "error"
      ? AlertCircle
      : toast.type === "info"
        ? Info
        : CheckCircle2;

  return (
    <div
      className={`toast toast-${toast.type}`}
      role={toast.type === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      <Icon size={16} className="toast-icon" />
      <span>{toast.text}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}
