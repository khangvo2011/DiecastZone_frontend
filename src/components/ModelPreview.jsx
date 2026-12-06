function ModelPreview({ name, className = "" }) {
  return (
    <div
      aria-label={`${name} model preview`}
      className={`flex items-center justify-center overflow-hidden bg-gradient-to-br ${className}`}
      role="img"
    >
      <div className="relative h-24 w-48 max-w-full transition duration-500">
        <div className="absolute bottom-5 left-2 right-2 h-10 -skew-x-12 rounded-[45%_35%_20%_20%] border-2 border-slate-500/50 bg-gradient-to-b from-white/90 to-slate-400/80 shadow-lg" />
        <div className="absolute bottom-12 left-12 h-8 w-20 -skew-x-12 rounded-t-[2rem] border-2 border-slate-500/50 bg-slate-300/80" />
        <div className="absolute bottom-4 left-8 h-7 w-7 rounded-full border-[5px] border-slate-700 bg-slate-200" />
        <div className="absolute bottom-4 right-8 h-7 w-7 rounded-full border-[5px] border-slate-700 bg-slate-200" />
      </div>
    </div>
  );
}

export default ModelPreview;
