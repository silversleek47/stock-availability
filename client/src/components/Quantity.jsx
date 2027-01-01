const STYLES = {
  ok: ["bg-navy text-white", "In stock"],
  low: ["bg-signal text-slate-900", "Low"],
  out: ["bg-red-700 text-white", "Out of stock"],
};

export default function Quantity({ part }) {
  const [colour, label] = STYLES[part.status];
  return (
    <span className={`grid w-24 shrink-0 rounded py-1.5 text-center ${colour}`}>
      <span className="text-2xl leading-tight font-semibold">{part.quantity}</span>
      <span className="text-sm leading-tight">{label}</span>
    </span>
  );
}
