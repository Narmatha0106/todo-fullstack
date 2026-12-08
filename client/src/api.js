async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  list: () => request("/api/todos"),
  create: (body) => request("/api/todos", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/todos/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  remove: (id) => request(`/api/todos/${id}`, { method: "DELETE" }),
  clearDone: () => request("/api/todos", { method: "DELETE" }),
};
