import { useEffect, useMemo, useState } from "react";
import { api } from "./api";

const FILTERS = ["All", "Active", "Done"];

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const run = async (fn) => {
    try {
      setError("");
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    run(async () => setTodos(await api.list())).finally(() => setLoading(false));
  }, []);

  const visible = useMemo(
    () =>
      todos.filter((t) =>
        filter === "All" ? true : filter === "Done" ? t.completed : !t.completed
      ),
    [todos, filter]
  );
  const remaining = todos.filter((t) => !t.completed).length;
  const doneCount = todos.length - remaining;

  const addTodo = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const created = await api.create({ title, priority });
      setTodos((prev) => [created, ...prev]);
      setTitle("");
    });
  };

  const toggle = (t) =>
    run(async () => {
      const updated = await api.update(t._id, { completed: !t.completed });
      setTodos((prev) => prev.map((x) => (x._id === t._id ? updated : x)));
    });

  const saveEdit = (t) =>
    run(async () => {
      const text = editText.trim();
      setEditingId(null);
      if (!text || text === t.title) return;
      const updated = await api.update(t._id, { title: text });
      setTodos((prev) => prev.map((x) => (x._id === t._id ? updated : x)));
    });

  const remove = (id) =>
    run(async () => {
      await api.remove(id);
      setTodos((prev) => prev.filter((x) => x._id !== id));
    });

  const clearDone = () =>
    run(async () => {
      await api.clearDone();
      setTodos((prev) => prev.filter((x) => !x.completed));
    });

  return (
    <main className="app">
      <header>
        <h1>Tasks</h1>
        <p className="count">
          {remaining} to do{doneCount > 0 && `, ${doneCount} done`}
        </p>
      </header>

      <form className="add" onSubmit={addTodo}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          maxLength={200}
          aria-label="New task"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button type="submit">Add task</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      <nav className="filters" aria-label="Filter tasks">
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? "on" : ""} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
        {doneCount > 0 && (
          <button className="clear" onClick={clearDone}>Clear completed</button>
        )}
      </nav>

      {loading ? (
        <p className="empty">Loading tasks…</p>
      ) : visible.length === 0 ? (
        <p className="empty">
          {todos.length === 0 ? "No tasks yet. Add your first one above." : `No ${filter.toLowerCase()} tasks.`}
        </p>
      ) : (
        <ul className="list">
          {visible.map((t) => (
            <li key={t._id} className={`item p-${t.priority} ${t.completed ? "done" : ""}`}>
              <input
                type="checkbox"
                checked={t.completed}
                onChange={() => toggle(t)}
                aria-label={`Mark "${t.title}" as ${t.completed ? "active" : "done"}`}
              />
              {editingId === t._id ? (
                <input
                  className="edit"
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={() => saveEdit(t)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit(t);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                />
              ) : (
                <span
                  className="title"
                  title="Double-click to edit"
                  onDoubleClick={() => {
                    setEditingId(t._id);
                    setEditText(t.title);
                  }}
                >
                  {t.title}
                </span>
              )}
              <span className="tag">{t.priority}</span>
              <button className="del" onClick={() => remove(t._id)} aria-label={`Delete "${t.title}"`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
