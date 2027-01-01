// The login cookie is sent automatically because every call goes to the same address.
export async function api(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server");
  }
  const data = await res.json().catch(() => ({ message: "Cannot reach the server" }));
  if (!res.ok) {
    const error = new Error(data.message);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const formatDate = (date) => new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
