import { useState } from "react";
import { useDispatch } from "react-redux";
import { savePart } from "../store/stockSlice";

const EMPTY = { partNumber: "", name: "", category: "", location: "", reorderLevel: 0 };

export default function PartForm({ part = EMPTY, categories = [], onSaved, onCancel }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    partNumber: part.partNumber, name: part.name, category: part.category, location: part.location, reorderLevel: part.reorderLevel,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      onSaved(await dispatch(savePart({ id: part._id, ...form })).unwrap());
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mb-6 grid gap-4 bg-white p-4 sm:grid-cols-2">
      <label className="label">Part number<input className="input" name="partNumber" value={form.partNumber} onChange={change} required maxLength={50} /></label>
      <label className="label">Name<input className="input" name="name" value={form.name} onChange={change} required maxLength={100} /></label>
      <label className="label">Category<input className="input" name="category" value={form.category} onChange={change} required maxLength={50} list="categories" /></label>
      <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      <label className="label">Location<input className="input" name="location" value={form.location} onChange={change} maxLength={100} placeholder="Back store, shelf 1" /></label>
      <label className="label">Reorder level<input className="input" name="reorderLevel" type="number" min="0" step="1" value={form.reorderLevel} onChange={change} required /></label>
      <p className="self-end text-slate-600">The part shows as low when its stock is at or below the reorder level.</p>
      {error && <p className="error sm:col-span-2" role="alert">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button className="btn" disabled={saving}>Save part</button>
        <button type="button" className="btn-light" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
