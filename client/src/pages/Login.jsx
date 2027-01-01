import { useState } from "react";
import { useDispatch } from "react-redux";
import { login, register } from "../store/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await dispatch(isNew ? register(form) : login(form)).unwrap();
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-4xl font-semibold">Parts Stock</h1>
      <p className="mt-1 mb-6 text-slate-600">{isNew ? "The first account becomes the manager." : "Log in to see what is on the shelves."}</p>
      <form onSubmit={submit} className="grid gap-4">
        {isNew && <label className="label">Name<input className="input" name="name" value={form.name} onChange={change} required maxLength={100} autoComplete="name" /></label>}
        <label className="label">Email<input className="input" name="email" type="email" value={form.email} onChange={change} required autoComplete="email" /></label>
        <label className="label">Password<input className="input" name="password" type="password" value={form.password} onChange={change} required
          minLength={isNew ? 8 : undefined} autoComplete={isNew ? "new-password" : "current-password"} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={sending}>{isNew ? "Create account" : "Log in"}</button>
      </form>
      <button className="mt-4 cursor-pointer text-navy underline" onClick={() => { setIsNew(!isNew); setError(""); }}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
    </main>
  );
}
