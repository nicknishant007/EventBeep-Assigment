import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  compact?: boolean;
}

export default function ErrorState({ message, onRetry, compact = false }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 sm:flex-row sm:items-center sm:justify-between ${
        compact ? "mb-4 p-4" : "p-6"
      }`}
    >
      <div className="flex items-start gap-3 text-red-700">
        <AlertCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p className="text-sm">
          {compact ? "Couldn't load more jobs. " : "We couldn't load jobs. "}
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
      >
        Retry
      </button>
    </div>
  );
}
