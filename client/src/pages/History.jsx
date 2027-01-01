import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import MovementTable from "../components/MovementTable";
import { clearView, fetchMovements } from "../store/stockSlice";

export default function History() {
  const dispatch = useDispatch();
  const { movements, error } = useSelector((state) => state.stock);
  const [type, setType] = useState("");

  useEffect(() => {
    dispatch(clearView());
    dispatch(fetchMovements(type ? { type } : {}));
  }, [dispatch, type]);

  return (
    <>
      <h1 className="text-3xl font-semibold">History</h1>
      <p className="mb-4 text-slate-600">The latest 100 changes in stock.</p>
      <select className="input mb-4 max-w-xs" aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">All changes</option>
        <option value="received">Received (purchases)</option>
        <option value="sold">Sold</option>
        <option value="used">Used</option>
      </select>
      {error && <p className="error" role="alert">{error}</p>}
      {!movements && !error && <p>Loading…</p>}
      {movements && <MovementTable movements={movements} />}
    </>
  );
}
