"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAuth, useUser } from "@clerk/nextjs";

type User = {
  serial_id: number;
  id: string;
  clerk_id: string;
  name: string;
  email: string;
  role: string;
  status: boolean;
};

type UserForm = {
  id: string;
  serial_id: string;
  clerk_id: string;
  name: string;
  email: string;
  role: string;
  status: string;
};

const emptyForm: UserForm = {
  id: "",
  serial_id: "",
  clerk_id: "",
  name: "",
  email: "",
  role: "student",
  status: "true",
};

export default function CrudPanel() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const currentClerkId = useMemo(() => user?.id || "", [user?.id]);

  async function apiFetch(path: string, init: RequestInit = {}) {
    const token = await getToken();

    if (!token) {
      throw new Error("Missing Clerk session token. Login again.");
    }

    const response = await fetch(`/api/backend${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });

    const text = await response.text();
    let data: unknown = text;

    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    if (!response.ok) {
      const detail =
        typeof data === "object" && data && "message" in data
          ? String((data as { message: unknown }).message)
          : String(data || response.statusText);

      throw new Error(`${response.status}: ${detail}`);
    }

    return data;
  }

  async function runAction(action: () => Promise<void>, success: string) {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await action();
      setMessage(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    await runAction(async () => {
      const data = await apiFetch("/api/user");
      setUsers(Array.isArray(data) ? (data as User[]) : []);
    }, "Users loaded");
  }

  async function getUserById() {
    if (!selectedId.trim()) {
      setError("Enter an ID first.");
      return;
    }

    await runAction(async () => {
      const data = (await apiFetch(`/api/user/${selectedId.trim()}`)) as User;
      setUsers([data]);
      setForm({
        id: data.id,
        serial_id: String(data.serial_id),
        clerk_id: data.clerk_id,
        name: data.name,
        email: data.email,
        role: data.role,
        status: String(data.status),
      });
    }, "User loaded");
  }

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await runAction(async () => {
      await apiFetch("/api/user", {
        method: "POST",
        body: JSON.stringify({
          clerk_id: form.clerk_id || currentClerkId,
          name: form.name,
          email: form.email,
          role: form.role,
          status: form.status === "true",
        }),
      });
      await loadUsers();
    }, "User created");
  }

  async function updateUser() {
    if (!selectedId.trim()) {
      setError("Enter the user path ID to update.");
      return;
    }

    await runAction(async () => {
      await apiFetch(`/api/user/${selectedId.trim()}`, {
        method: "PUT",
        body: JSON.stringify({
          serial_id: Number(form.serial_id || 0),
          id: form.id || selectedId.trim(),
          clerk_id: form.clerk_id || currentClerkId,
          name: form.name,
          email: form.email,
          role: form.role,
          status: form.status === "true",
        }),
      });
      await loadUsers();
    }, "User updated");
  }

  async function deleteUser(id = selectedId) {
    if (!id.trim()) {
      setError("Enter the user path ID to delete.");
      return;
    }

    await runAction(async () => {
      await apiFetch(`/api/user/${id.trim()}`, {
        method: "DELETE",
      });
      setUsers((current) => current.filter((user) => user.id !== id));
    }, "User deleted");
  }

  function editUser(user: User) {
    setSelectedId(user.id);
    setForm({
      id: user.id,
      serial_id: String(user.serial_id),
      clerk_id: user.clerk_id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: String(user.status),
    });
  }

  function updateField(field: keyof UserForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="grid">
      <section className="card grid" style={{ padding: 24 }}>
        <div className="row space-between">
          <div>
            <h2 style={{ margin: 0 }}>API controls</h2>
            <p className="muted" style={{ marginBottom: 0 }}>
              Signed in as Clerk user: {currentClerkId || "loading..."}
            </p>
          </div>
          <button className="button" disabled={loading} onClick={loadUsers}>
            Load all users
          </button>
        </div>

        <div className="row">
          <input
            className="input"
            style={{ maxWidth: 420 }}
            placeholder="Path ID for GET / PUT / DELETE"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          />
          <button className="button secondary" disabled={loading} onClick={getUserById}>
            Get by ID
          </button>
          <button className="button danger" disabled={loading} onClick={() => deleteUser()}>
            Delete by ID
          </button>
        </div>

        {message ? <div className="success">{message}</div> : null}
        {error ? <div className="error">{error}</div> : null}
      </section>

      <section className="card" style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>Create / update user</h2>

        <form className="grid" onSubmit={createUser}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <label className="label">
              UUID id
              <input
                className="input"
                placeholder="Used by PUT body"
                value={form.id}
                onChange={(event) => updateField("id", event.target.value)}
              />
            </label>

            <label className="label">
              Serial id
              <input
                className="input"
                placeholder="Used by PUT body"
                value={form.serial_id}
                onChange={(event) => updateField("serial_id", event.target.value)}
              />
            </label>

            <label className="label">
              Clerk id
              <input
                className="input"
                placeholder={currentClerkId || "user_xxx"}
                value={form.clerk_id}
                onChange={(event) => updateField("clerk_id", event.target.value)}
              />
            </label>

            <label className="label">
              Name
              <input
                className="input"
                required
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </label>

            <label className="label">
              Email
              <input
                className="input"
                required
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
              />
            </label>

            <label className="label">
              Role
              <select
                className="input"
                value={form.role}
                onChange={(event) => updateField("role", event.target.value)}
              >
                <option value="student">student</option>
                <option value="teacher">teacher</option>
                <option value="admin">admin</option>
              </select>
            </label>

            <label className="label">
              Status
              <select
                className="input"
                value={form.status}
                onChange={(event) => updateField("status", event.target.value)}
              >
                <option value="true">active</option>
                <option value="false">inactive</option>
              </select>
            </label>
          </div>

          <div className="row">
            <button className="button" disabled={loading} type="submit">
              Create user
            </button>
            <button
              className="button secondary"
              disabled={loading}
              type="button"
              onClick={updateUser}
            >
              Update selected user
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                setForm(emptyForm);
                setSelectedId("");
              }}
            >
              Clear form
            </button>
          </div>
        </form>
      </section>

      <section className="card" style={{ padding: 24, overflowX: "auto" }}>
        <div className="row space-between">
          <h2 style={{ marginTop: 0 }}>Users</h2>
          <span className="muted">{users.length} loaded</span>
        </div>

        <table>
          <thead>
            <tr>
              <th>serial</th>
              <th>id</th>
              <th>clerk_id</th>
              <th>name</th>
              <th>email</th>
              <th>role</th>
              <th>status</th>
              <th>actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={8} className="muted">
                  No users loaded yet.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.serial_id}</td>
                  <td style={{ maxWidth: 220, wordBreak: "break-all" }}>
                    {user.id}
                  </td>
                  <td style={{ maxWidth: 220, wordBreak: "break-all" }}>
                    {user.clerk_id}
                  </td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.status ? "active" : "inactive"}</td>
                  <td>
                    <div className="row">
                      <button
                        className="button secondary"
                        type="button"
                        onClick={() => editUser(user)}
                      >
                        Edit
                      </button>
                      <button
                        className="button danger"
                        type="button"
                        disabled={loading}
                        onClick={() => deleteUser(user.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
