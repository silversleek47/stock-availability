import { Link } from "react-router-dom";
import { formatDate } from "../utils/api";

const TYPE_LABELS = { received: "Received", sold: "Sold", used: "Used" };
const HEADINGS = "border-b-2 border-slate-300 px-3 py-2 font-semibold whitespace-nowrap";
const CELL = "border-b border-slate-200 px-3 py-2";

export default function MovementTable({ movements, showPart = true }) {
  if (movements.length === 0) return <p>Nothing recorded yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full bg-white text-left">
        <thead>
          <tr>
            <th className={HEADINGS}>Date</th>
            {showPart && <th className={HEADINGS}>Part</th>}
            <th className={HEADINGS}>Type</th>
            <th className={`${HEADINGS} text-right`}>Change</th>
            <th className={`${HEADINGS} text-right`}>Stock after</th>
            <th className={HEADINGS}>Supplier or customer</th>
            <th className={HEADINGS}>Note</th>
            <th className={HEADINGS}>By</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m._id}>
              <td className={`${CELL} whitespace-nowrap`}>{formatDate(m.createdAt)}</td>
              {showPart && <td className={CELL}><Link className="text-navy underline" to={`/parts/${m.part}`}>{m.partName}</Link></td>}
              <td className={CELL}>{TYPE_LABELS[m.type]}</td>
              <td className={`${CELL} text-right`}>{m.type === "received" ? "+" : "−"}{m.quantity}</td>
              <td className={`${CELL} text-right`}>{m.stockAfter}</td>
              <td className={CELL}>{m.party}</td>
              <td className={CELL}>{m.note}</td>
              <td className={CELL}>{m.userName}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
