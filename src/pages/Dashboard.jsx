import { useEffect, useState } from "react";
import API from "../api";

const Dashboard = ({ user, onLogout }) => {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [newTodo, setNewTodo] = useState({
    title: "",
    description: "",
    dueDate: "",
  });
  const [loadingTodos, setLoadingTodos] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  // For editing
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    title: "",
    description: "",
    dueDate: "",
  });

  const fetchTodos = async () => {
    setLoadingTodos(true);
    setError("");
    try {
      const res = await API.get("/todos");
      setTodos(res.data);
    } catch (err) {
      setError("Failed to load todos");
    } finally {
      setLoadingTodos(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTodo.title.trim()) {
      setError("Title is required");
      return;
    }
    setCreating(true);
    setError("");
    try {
      const res = await API.post("/todos", {
        title: newTodo.title,
        description: newTodo.description,
        dueDate: newTodo.dueDate || null,
      });
      setTodos((prev) => [res.data, ...prev]);
      setNewTodo({ title: "", description: "", dueDate: "" });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create todo");
    } finally {
      setCreating(false);
    }
  };

  const toggleTodo = async (todo) => {
    // Don’t allow toggle while this item is being edited (optional)
    if (editingId === todo._id) return;

    try {
      const res = await API.put(`/todos/${todo._id}`, {
        completed: !todo.completed,
      });
      setTodos((prev) =>
        prev.map((t) => (t._id === todo._id ? res.data : t))
      );
    } catch (err) {
      setError("Failed to update todo");
    }
  };

  const deleteTodo = async (todoId) => {
    try {
      await API.delete(`/todos/${todoId}`);
      setTodos((prev) => prev.filter((t) => t._id !== todoId));
      if (editingId === todoId) {
        setEditingId(null);
      }
    } catch (err) {
      setError("Failed to delete todo");
    }
  };

  // ---- EDIT HANDLERS ----

  const startEditing = (todo) => {
    setEditingId(todo._id);
    setEditData({
      title: todo.title,
      description: todo.description || "",
      dueDate: todo.dueDate ? todo.dueDate.slice(0, 10) : "",
    });
    setError("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditData({ title: "", description: "", dueDate: "" });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editData.title.trim()) {
      setError("Title is required for update");
      return;
    }

    try {
      const res = await API.put(`/todos/${editingId}`, {
        title: editData.title,
        description: editData.description,
        dueDate: editData.dueDate || null,
      });

      setTodos((prev) =>
        prev.map((t) => (t._id === editingId ? res.data : t))
      );
      cancelEditing();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update todo");
    }
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="max-w-5xl mx-auto py-4 px-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-sky-400">
              MERN Todo Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              Logged in as{" "}
              <span className="font-medium">{user.name}</span> ({user.email})
            </p>
          </div>
          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-xs font-medium"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-6 md:grid-cols-[1.2fr,1.8fr]">
        {/* Create Todo card */}
        <section className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 shadow-lg">
          <h2 className="text-lg font-semibold mb-3">Add a new task</h2>

          {error && (
            <p className="text-xs text-red-400 bg-red-900/30 px-3 py-2 rounded-lg mb-3">
              {error}
            </p>
          )}

          <form className="space-y-3" onSubmit={handleCreate}>
            <div>
              <label className="block text-xs mb-1">Title</label>
              <input
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                value={newTodo.title}
                onChange={(e) =>
                  setNewTodo((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
              />
            </div>

            <div>
              <label className="block text-xs mb-1">Description</label>
              <textarea
                rows="3"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm resize-none"
                value={newTodo.description}
                onChange={(e) =>
                  setNewTodo((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              ></textarea>
            </div>

            <div>
              <label className="block text-xs mb-1">Due Date (optional)</label>
              <input
                type="date"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                value={newTodo.dueDate}
                onChange={(e) =>
                  setNewTodo((prev) => ({
                    ...prev,
                    dueDate: e.target.value,
                  }))
                }
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-sm font-medium transition"
            >
              {creating ? "Adding..." : "Add task"}
            </button>
          </form>
        </section>

        {/* Todo list card */}
        <section className="bg-slate-800/70 border border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Your tasks</h2>
            <div className="flex gap-1 bg-slate-900 rounded-xl p-1">
              {["all", "active", "completed"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize ${
                    filter === f
                      ? "bg-sky-500 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loadingTodos ? (
            <p className="text-sm text-slate-400">Loading todos...</p>
          ) : filteredTodos.length === 0 ? (
            <p className="text-sm text-slate-400">
              No tasks yet. Add your first one!
            </p>
          ) : (
            <ul className="space-y-2 overflow-y-auto max-h-[420px] pr-1">
              {filteredTodos.map((todo) => {
                const isEditing = editingId === todo._id;

                return (
                  <li
                    key={todo._id}
                    className="flex items-start gap-3 bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-2"
                  >
                    {/* Toggle complete checkbox */}
                    <button
                      onClick={() => toggleTodo(todo)}
                      className={`mt-1 w-5 h-5 rounded-full border flex items-center justify-center text-xs ${
                        todo.completed
                          ? "bg-emerald-500 border-emerald-500"
                          : "border-slate-500"
                      }`}
                    >
                      {todo.completed && "✓"}
                    </button>

                    <div className="flex-1">
                      {isEditing ? (
                        // EDIT MODE
                        <form className="space-y-2" onSubmit={saveEdit}>
                          <input
                            className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                            value={editData.title}
                            onChange={(e) =>
                              setEditData((prev) => ({
                                ...prev,
                                title: e.target.value,
                              }))
                            }
                          />
                          <textarea
                            rows="2"
                            className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs resize-none"
                            value={editData.description}
                            onChange={(e) =>
                              setEditData((prev) => ({
                                ...prev,
                                description: e.target.value,
                              }))
                            }
                          ></textarea>
                          <input
                            type="date"
                            className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                            value={editData.dueDate}
                            onChange={(e) =>
                              setEditData((prev) => ({
                                ...prev,
                                dueDate: e.target.value,
                              }))
                            }
                          />

                          <div className="flex gap-2 mt-1">
                            <button
                              type="submit"
                              className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-xs font-medium"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        // VIEW MODE
                        <>
                          <div className="flex justify-between items-start gap-2">
                            <h3
                              className={`text-sm font-medium ${
                                todo.completed
                                  ? "line-through text-slate-400"
                                  : "text-slate-100"
                              }`}
                            >
                              {todo.title}
                            </h3>
                            <div className="flex gap-2">
                              <button
                                onClick={() => startEditing(todo)}
                                className="text-xs text-sky-400 hover:text-sky-300"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteTodo(todo._id)}
                                className="text-xs text-red-400 hover:text-red-300"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          {todo.description && (
                            <p className="text-xs text-slate-400 mt-1">
                              {todo.description}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] uppercase tracking-wide text-slate-500">
                              {todo.completed ? "Completed" : "Pending"}
                            </span>
                            {todo.dueDate && (
                              <span className="text-[10px] text-sky-400">
                                Due:{" "}
                                {new Date(todo.dueDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
