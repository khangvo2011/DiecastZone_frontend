function CatalogState({ title, message, onRetry, className = "" }) {
  return (
    <div
      className={`col-span-full flex min-h-64 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center ${className}`}
      role="status"
    >
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-lg text-sm text-slate-600">{message}</p>
      {onRetry && (
        <button
          className="mt-5 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export default CatalogState;
