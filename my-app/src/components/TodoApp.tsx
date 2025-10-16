"use client";

import { useEffect, useMemo, useState } from "react";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

type TodoFilter = "all" | "active" | "completed";

const STORAGE_KEY = "todos-v1";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return (crypto as Crypto).randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [filter, setFilter] = useState<TodoFilter>("all");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Todo[];
        setTodos(Array.isArray(parsed) ? parsed : []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {}
  }, [todos]);

  const remainingCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos]
  );

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  function handleAddTodo() {
    const title = newTitle.trim();
    if (!title) return;
    const todo: Todo = { id: createId(), title, completed: false };
    setTodos((prev) => [todo, ...prev]);
    setNewTitle("");
  }

  function handleToggle(id: string) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function handleDelete(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  function handleClearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight text-center mb-6">
        Todo List
      </h1>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddTodo();
          }}
          placeholder="Add a new task..."
          className="flex-1 rounded-md border border-black/10 dark:border-white/15 bg-white/80 dark:bg-white/5 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="New todo title"
        />
        <button
          onClick={handleAddTodo}
          className="rounded-md bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-500 active:bg-blue-700 disabled:opacity-50"
          disabled={!newTitle.trim()}
        >
          Add
        </button>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-black/60 dark:text-white/60">
          {remainingCount} item{remainingCount === 1 ? "" : "s"} left
        </div>
        <div className="inline-flex rounded-md border border-black/10 dark:border-white/15 overflow-hidden text-sm">
          {(["all", "active", "completed"] as const).map((key) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={"px-3 py-1.5 transition-colors " +
                (filter === key
                  ? "bg-black/80 text-white dark:bg-white/80 dark:text-black"
                  : "hover:bg-black/5 dark:hover:bg-white/10")}
            >
              {key[0].toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <ul className="space-y-2">
        {filteredTodos.length === 0 && (
          <li className="text-sm text-black/50 dark:text-white/50 text-center py-6">
            No tasks to show
          </li>
        )}
        {filteredTodos.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-3 rounded-md border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/5 px-3 py-2"
          >
            <input
              id={`todo-${todo.id}`}
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggle(todo.id)}
              className="size-4 accent-blue-600"
            />
            <label
              htmlFor={`todo-${todo.id}`}
              className={
                "flex-1 select-none " +
                (todo.completed ? "line-through text-black/40 dark:text-white/40" : "")
              }
            >
              {todo.title}
            </label>
            <button
              onClick={() => handleDelete(todo.id)}
              className="text-black/50 hover:text-black dark:text-white/50 dark:hover:text-white"
              aria-label="Delete todo"
              title="Delete"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-5"
              >
                <path d="M9 3h6a1 1 0 0 1 1 1v1h4v2h-1v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7H3V5h4V4a1 1 0 0 1 1-1Zm1 2v0h4V5h-4Zm-2 4h2v10H8V9Zm6 0h2v10h-2V9Z" />
              </svg>
            </button>
          </li>
        ))}
      </ul>

      <div className="flex justify-end mt-4">
        <button
          onClick={handleClearCompleted}
          className="text-sm text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
        >
          Clear completed
        </button>
      </div>
    </div>
  );
}
