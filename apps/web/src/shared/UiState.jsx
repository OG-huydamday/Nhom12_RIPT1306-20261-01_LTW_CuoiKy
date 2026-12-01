import { AlertCircle, CheckCircle2, Info, Loader2, UtensilsCrossed } from "lucide-react";

export function ErrorBanner({ children, onRetry, retryLabel = "Thử lại", className = "" }) {
  if (!children) return null;
  return (
    <p role="alert" className={`ui-alert-error ${className}`.trim()}>
      <AlertCircle size={18} strokeWidth={2} aria-hidden="true" />
      <span>{children}</span>
      {onRetry && (
        <button type="button" className="btn-secondary" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </p>
  );
}

export function StatusAlert({ tone = "info", children, className = "" }) {
  if (!children) return null;
  const Icon =
    tone === "error"
      ? AlertCircle
      : tone === "success"
        ? CheckCircle2
        : Info;
  const toneClass =
    tone === "error"
      ? "ui-alert-error"
      : tone === "success"
        ? "ui-alert-success"
        : tone === "warn"
          ? "ui-alert-warn"
          : "ui-alert-info";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`ui-alert ${toneClass} ${className}`.trim()}>
      <Icon size={18} strokeWidth={2} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function LoadingState({ text = "Đang tải dữ liệu…" }) {
  return (
    <p role="status" className="ui-loading">
      <Loader2 size={18} strokeWidth={2} aria-hidden="true" />
      <span>{text}</span>
    </p>
  );
}

export function EmptyState({ title, description, action, icon: CustomIcon = UtensilsCrossed }) {
  return (
    <div className="ui-state-box">
      <CustomIcon size={28} strokeWidth={2} aria-hidden="true" />
      {title && <h2>{title}</h2>}
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
