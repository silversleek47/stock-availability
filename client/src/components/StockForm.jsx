import { useState } from "react";
import { useDispatch } from "react-redux";
import { recordMovement } from "../store/stockSlice";

const EMPTY = { type: "sold", quantity: "1", party: "", note: "" };
const PARTY_LABELS = { received: "Supplier", sold: "Customer", used: "Job or person" };

export default function StockForm({ partId }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true); // also blocks a double click
    setMessage(null);
    try {
      const { part } = await dispatch(recordMovement({ partId, ...form, quantity: Number(form.quantity) })).unwrap();
      setMessage({ text: `Saved. ${part.quantity} now in stock.` });
      setForm({ ...EMPTY, type: form.type });
    } catch (err) {
      setMessage({ text: err.message, failed: true });
    }
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 bg-white p-4 sm:grid-cols-2">
      <label className="label">What happened?
        <select className="input" name="type" value={form.type} onChange={change}>
          <option value="sold">Sold to a customer</option>
          <option value="used">Used in the showroom</option>
          <option value="received">Received from a supplier</option>
        </select>
      </label>
      <label className="label">Quantity<input className="input" name="quantity" type="number" min="1" max="100000" step="1" value={form.quantity} onChange={change} required /></label>
      <label className="label">{PARTY_LABELS[form.type]}<input className="input" name="party" value={form.party} onChange={change} maxLength={100} placeholder="Optional" /></label>
      <label className="label">Note<input className="input" name="note" value={form.note} onChange={change} maxLength={200} placeholder="Optional" /></label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button className="btn" disabled={saving}>Save</button>
        {message && <p className={message.failed ? "error" : "font-medium text-green-800"} role="status">{message.text}</p>}
      </div>
    </form>
  );
}
