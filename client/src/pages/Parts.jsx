import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import PartForm from "../components/PartForm";
import PartList from "../components/PartList";
import { clearView, fetchParts } from "../store/stockSlice";

export default function Parts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { parts, categories, error } = useSelector((state) => state.stock);
  const isManager = useSelector((state) => state.auth.user.role === "manager");
  const [adding, setAdding] = useState(false);
  // The filters live in the address, so a filtered list can be bookmarked.
  const [params, setParams] = useSearchParams();
  const query = params.toString();

  useEffect(() => {
    dispatch(clearView());
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => dispatch(fetchParts(query)), 200); // wait for a pause in typing
    return () => clearTimeout(timer);
  }, [dispatch, query]);

  function setFilter(e) {
    const next = new URLSearchParams(params);
    if (e.target.value) next.set(e.target.name, e.target.value);
    else next.delete(e.target.name);
    setParams(next, { replace: true });
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Parts</h1>
        {isManager && !adding && <button className="btn" onClick={() => setAdding(true)}>Add a part</button>}
      </div>
      {adding && <PartForm categories={categories} onSaved={(part) => navigate(`/parts/${part._id}`)} onCancel={() => setAdding(false)} />}
      <div className="mb-4 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <input className="input" type="search" name="search" aria-label="Search parts" placeholder="Name, part number or category" value={params.get("search") ?? ""} onChange={setFilter} />
        <select className="input" name="category" aria-label="Category" value={params.get("category") ?? ""} onChange={setFilter}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" name="stock" aria-label="Stock level" value={params.get("stock") ?? ""} onChange={setFilter}>
          <option value="">Any stock level</option>
          <option value="low">Low</option>
          <option value="out">Out of stock</option>
        </select>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!parts && !error && <p>Loading…</p>}
      {parts?.length === 0 && <p>{query ? "No part matches this search." : isManager ? "No parts yet. Add the first one." : "No parts yet. A manager can add them."}</p>}
      {parts?.length > 0 && <PartList parts={parts} />}
    </>
  );
}
