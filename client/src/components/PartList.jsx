import { Link } from "react-router-dom";
import Quantity from "./Quantity";

export default function PartList({ parts }) {
  return (
    <ul className="divide-y divide-slate-200 bg-white">
      {parts.map((part) => (
        <li key={part._id}>
          <Link to={`/parts/${part._id}`} className="flex items-center gap-4 p-3 hover:bg-slate-50">
            <Quantity part={part} />
            <span className="grid min-w-0 wrap-anywhere">
              <span className="text-lg font-semibold">{part.name}</span>
              <span className="text-slate-600">{part.partNumber}, {part.category}</span>
              {part.location && <span className="text-slate-600">{part.location}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
