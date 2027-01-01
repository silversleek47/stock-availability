import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import MovementTable from "../components/MovementTable";
import PartForm from "../components/PartForm";
import Quantity from "../components/Quantity";
import StockForm from "../components/StockForm";
import { clearView, deletePart, fetchMovements, fetchPart } from "../store/stockSlice";

export default function PartDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { part, movements, categories, error } = useSelector((state) => state.stock);
  const isManager = useSelector((state) => state.auth.user.role === "manager");
  const [editing, setEditing] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    dispatch(clearView());
    setEditing(false);
    setDeleteError("");
    dispatch(fetchPart(id));
    dispatch(fetchMovements({ part: id }));
  }, [dispatch, id]);

  async function remove() {
    if (!window.confirm(`Delete ${part.name}? Its history is kept.`)) return;
    try {
      await dispatch(deletePart(id)).unwrap();
      navigate("/parts");
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  if (error) return <><p className="error mb-4" role="alert">{error}</p><Link className="text-navy underline" to="/parts">See all parts</Link></>;
  if (!part) return <p>Loading…</p>;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <Quantity part={part} />
        <div className="mr-auto min-w-0 wrap-anywhere">
          <h1 className="text-3xl font-semibold">{part.name}</h1>
          <p className="text-slate-600">{part.partNumber}, {part.category}{part.location && `, ${part.location}`}. Reorder level {part.reorderLevel}.</p>
        </div>
        {isManager && !editing && (
          <div className="flex gap-3">
            <button className="btn-light" onClick={() => setEditing(true)}>Edit</button>
            <button className="btn-light" onClick={remove}>Delete</button>
          </div>
        )}
      </div>
      {deleteError && part.quantity > 0 && <p className="error mb-4" role="alert">{deleteError}</p>}
      {editing && <PartForm part={part} categories={categories} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />}
      <h2 className="mb-2 text-xl font-semibold">Record a change</h2>
      <StockForm partId={id} />
      <h2 className="mt-8 mb-2 text-xl font-semibold">History</h2>
      {movements ? <MovementTable movements={movements} showPart={false} /> : <p>Loading…</p>}
    </>
  );
}
