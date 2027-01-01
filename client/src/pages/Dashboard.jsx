import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import MovementTable from "../components/MovementTable";
import PartList from "../components/PartList";
import { fetchSummary } from "../store/stockSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const { summary, error } = useSelector((state) => state.stock);

  useEffect(() => {
    dispatch(fetchSummary());
  }, [dispatch]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!summary) return <p>Loading…</p>;
  const { totalParts, totalUnits, low, out, reorder, recent } = summary;
  return (
    <>
      <h1 className="mb-2 text-3xl font-semibold">Dashboard</h1>
      <p className="mb-6 text-lg">
        {totalUnits} units across {totalParts} parts. <Link className="text-navy underline" to="/parts?stock=low">{low} low</Link> and{" "}
        <Link className="text-navy underline" to="/parts?stock=out">{out} out of stock</Link>.
      </p>
      <h2 className="mb-2 text-xl font-semibold">Needs reordering</h2>
      {reorder.length > 0 ? <PartList parts={reorder} /> : <p>Every part is above its reorder level.</p>}
      <h2 className="mt-8 mb-2 text-xl font-semibold">Latest changes</h2>
      <MovementTable movements={recent} />
    </>
  );
}
