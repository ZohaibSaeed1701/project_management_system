import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Sidebar } from "../components/Sidebar";
import { api } from "../lib/api";
import { User } from "../types";

export const DashboardPage = () => {
  const { user, signup, logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [deletePending, setDeletePending] = useState<string | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projDev, setProjDev] = useState("");
  const [taskDev, setTaskDev] = useState("");
  const [taskProject, setTaskProject] = useState("");
  const [taskName, setTaskName] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskStatus, setTaskStatus] = useState("pending");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [taskMsg, setTaskMsg] = useState<string | null>(null);
  const [taskErr, setTaskErr] = useState<string | null>(null);
  const [taskLoading, setTaskLoading] = useState(false);
  const [devStatusFilter, setDevStatusFilter] = useState("all");
  const [devPriorityFilter, setDevPriorityFilter] = useState("all");
  const [devSearch, setDevSearch] = useState("");

  if (!user) {
    return <p className="text-center mt-20 text-slate-600">Please sign in.</p>;
  }

  const targetRole =
    user.role === "admin"
      ? "project_manager"
      : user.role === "project_manager"
        ? "developer"
        : null;

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await api.get<{ data: User[] }>("/users");
      setUsers(res.data.data);
    } catch (err) {
      // ignore for now; lightweight feedback can be added
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadProjects = async () => {
    try {
      setLoadingProjects(true);
      const res = await api.get<{ data: any[] }>("/projects");
      setProjects(res.data.data);
    } catch {
      // ignore
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadTasks = async () => {
    try {
      setLoadingTasks(true);
      const res = await api.get<{ data: any[] }>("/tasks");
      setTasks(res.data.data);
    } catch {
      // ignore
    } finally {
      setLoadingTasks(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadUsers();
      loadProjects();
      loadTasks();
    }
  }, [user]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!targetRole) return;
    setMessage(null);
    setError(null);
    setLoading(true);
    try {
      await signup({
        name,
        email,
        password,
        role: targetRole,
      });
      setMessage(`Created ${targetRole.replace("_", " ")} successfully`);
      await loadUsers();
      await loadProjects();
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setDeletePending(id);
      await api.delete(`/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setDeletePending(null);
    }
  };

  const managers = users.filter((u) => u.role === "project_manager");
  const developers = users.filter((u) => u.role === "developer");
  const devProjects = (devId: string) =>
    projects.filter((p) =>
      (p.assignedUsers || []).some((u: any) => u === devId || u?._id === devId)
    );
  const devTasks = (devId: string) =>
    tasks.filter((t) =>
      (t.assignedUsers || []).some((u: any) => u === devId || u?._id === devId)
    );

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setLoading(true);
    try {
      await api.post("/projects", {
        name: projName,
        description: projDesc,
        assignedUsers: projDev ? [projDev] : [],
      });
      setMessage("Project created");
      setProjName("");
      setProjDesc("");
      setProjDev("");
      await loadProjects();
      await loadTasks();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTask = async (e: FormEvent) => {
    e.preventDefault();
    setTaskErr(null);
    setTaskMsg(null);
    setTaskLoading(true);
    try {
      const statusMap: Record<string, string> = {
        pending: "todo",
        working: "in_progress",
        completed: "completed",
      };
      await api.post("/tasks", {
        name: taskName,
        description: taskDesc,
        status: statusMap[taskStatus] || "todo",
        priority: taskPriority,
        assignedUsers: [taskDev],
        project: taskProject,
      });
      setTaskMsg("Task assigned");
      setTaskName("");
      setTaskDesc("");
      setTaskStatus("pending");
      setTaskPriority("medium");
      setTaskProject("");
      await loadTasks();
    } catch (err) {
      setTaskErr((err as Error).message);
    } finally {
      setTaskLoading(false);
    }
  };

  const handleStatusChange = async (taskId: string, status: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      await loadTasks();
    } catch (err) {
      setTaskErr((err as Error).message);
    }
  };

  const filteredDevTasks = devTasks(user._id).filter((t) => {
    const matchesStatus =
      devStatusFilter === "all" ? true : t.status === devStatusFilter;
    const matchesPriority =
      devPriorityFilter === "all" ? true : (t.priority || "medium") === devPriorityFilter;
    const q = devSearch.toLowerCase();
    const matchesSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      (t.description || "").toLowerCase().includes(q) ||
      (t.project?.name || t.project || "").toString().toLowerCase().includes(q);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <div className="flex gap-4">
      <Sidebar />
      <div className="flex-1 space-y-4">
        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-600">Welcome</p>
            <h2 className="text-xl font-semibold">
              {user.name} — {user.role}
            </h2>
          </div>
          <button
            onClick={logout}
            className="text-sm text-red-600 hover:underline"
          >
            Logout
          </button>
        </div>

        {targetRole ? (
          <div
            id={
              user.role === "admin" ? "add-manager" : "add-developer"
            }
            className="card p-5 space-y-4"
          >
            <div>
              <h3 className="text-lg font-semibold">
                Add {targetRole === "project_manager" ? "Manager" : "Developer"}
              </h3>
              <p className="text-sm text-slate-600">
                {user.role === "admin"
                  ? "Admin can create project managers."
                  : "Managers can create developers."}
              </p>
            </div>
            <form className="grid md:grid-cols-2 gap-3" onSubmit={handleCreate}>
              <div className="space-y-1">
                <label className="text-sm font-medium">Name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Email</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="user@example.com"
                />
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="text-sm font-medium">Password</label>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Set a password"
                />
              </div>
              {error && (
                <p className="text-sm text-red-600 md:col-span-2">{error}</p>
              )}
              {message && (
                <p className="text-sm text-green-600 md:col-span-2">{message}</p>
              )}
              <div className="md:col-span-2">
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Developer Dashboard</h3>
                <p className="text-sm text-slate-600">
                  You are signed in as developer.
                </p>
              </div>
              {loadingTasks && (
                <span className="text-xs text-slate-500">Loading tasks...</span>
              )}
            </div>
            {devTasks(user._id).length === 0 ? (
              <p className="text-sm text-slate-600">No tasks assigned.</p>
            ) : (
              <div className="space-y-2">
                {devTasks(user._id).map((t) => (
                  <div
                    key={t._id}
                    className="flex flex-col gap-2 border rounded-xl px-3 py-3 bg-white"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{t.name}</p>
                        <p className="text-xs text-slate-500">
                          {t.description || "No description"}
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-100 capitalize">
                        {t.priority || "medium"}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span>
                        Project: {t.project?.name || t.project || "N/A"}
                      </span>
                      <span>Status:</span>
                      <select
                        className="input max-w-[150px]"
                        value={t.status}
                        onChange={(e) => handleStatusChange(t._id, e.target.value)}
                      >
                        <option value="todo">Pending</option>
                        <option value="in_progress">Working</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {user.role === "admin" && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="card p-3">
                <p className="text-xs text-slate-500">Managers</p>
                <p className="text-2xl font-semibold">{managers.length}</p>
              </div>
              <div className="card p-3">
                <p className="text-xs text-slate-500">Developers</p>
                <p className="text-2xl font-semibold">{developers.length}</p>
              </div>
              <div className="card p-3">
                <p className="text-xs text-slate-500">Projects</p>
                <p className="text-2xl font-semibold">{projects.length}</p>
              </div>
              <div className="card p-3">
                <p className="text-xs text-slate-500">Tasks</p>
                <p className="text-2xl font-semibold">{tasks.length}</p>
              </div>
            </div>

            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Managers</h3>
                {loadingUsers && (
                  <span className="text-xs text-slate-500">Loading...</span>
                )}
              </div>
              {managers.length === 0 && (
                <p className="text-sm text-slate-600">No managers yet.</p>
              )}
              <div className="space-y-2">
                {managers.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between border rounded-xl px-3 py-2 bg-white"
                  >
                    <div>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.email}</p>
                    </div>
                    {deletePending === m._id ? (
                      <button
                        onClick={() => handleDelete(m._id)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Confirm delete
                      </button>
                    ) : (
                      <button
                        onClick={() => setDeletePending(m._id)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(user.role === "admin" || user.role === "project_manager") && (
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Developers</h3>
              {loadingUsers && (
                <span className="text-xs text-slate-500">Loading...</span>
              )}
            </div>
            {developers.length === 0 && (
              <p className="text-sm text-slate-600">No developers yet.</p>
            )}
            <div className="space-y-2">
              {developers.map((d) => (
                <div
                  key={d._id}
                  className="flex flex-col gap-2 border rounded-xl px-3 py-3 bg-white"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {deletePending === d._id ? (
                        <button
                          onClick={() => handleDelete(d._id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Confirm delete
                        </button>
                      ) : (
                        <button
                          onClick={() => setDeletePending(d._id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-slate-600">
                    Projects: {devProjects(d._id).length}
                  </div>
                  {user.role !== "developer" && (
                    <details className="border rounded-lg p-2 bg-slate-50">
                      <summary className="text-sm font-semibold cursor-pointer">
                        Assign Task to {d.name}
                      </summary>
                      <form className="space-y-2 mt-2" onSubmit={handleAssignTask}>
                        <input type="hidden" value={d._id} onChange={() => {}} />
                        <div className="space-y-1">
                          <label className="text-xs font-medium">Task Name</label>
                          <input
                            className="input"
                            value={taskDev === d._id ? taskName : ""}
                            onChange={(e) => {
                              setTaskDev(d._id);
                              setTaskName(e.target.value);
                            }}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium">Description</label>
                          <textarea
                            className="input"
                            value={taskDev === d._id ? taskDesc : ""}
                            onChange={(e) => {
                              setTaskDev(d._id);
                              setTaskDesc(e.target.value);
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-xs font-medium">Status</label>
                            <select
                              className="input"
                              value={taskDev === d._id ? taskStatus : "pending"}
                              onChange={(e) => {
                                setTaskDev(d._id);
                                setTaskStatus(e.target.value);
                              }}
                            >
                              <option value="pending">Pending</option>
                              <option value="working">Working</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-medium">Priority</label>
                            <select
                              className="input"
                              value={taskDev === d._id ? taskPriority : "medium"}
                              onChange={(e) => {
                                setTaskDev(d._id);
                                setTaskPriority(e.target.value);
                              }}
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                            </select>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium">Project</label>
                          <select
                            className="input"
                            value={taskDev === d._id ? taskProject : ""}
                            onChange={(e) => {
                              setTaskDev(d._id);
                              setTaskProject(e.target.value);
                            }}
                            required
                          >
                            <option value="">Select project</option>
                            {devProjects(d._id).map((p) => (
                              <option key={p._id} value={p._id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        {taskErr && taskDev === d._id && (
                          <p className="text-xs text-red-600">{taskErr}</p>
                        )}
                        {taskMsg && taskDev === d._id && (
                          <p className="text-xs text-green-600">{taskMsg}</p>
                        )}
                        <button
                          type="submit"
                          onClick={() => setTaskDev(d._id)}
                          className="btn-primary text-sm"
                          disabled={taskLoading}
                        >
                          {taskLoading && taskDev === d._id
                            ? "Assigning..."
                            : "Assign Task"}
                        </button>
                      </form>
                    </details>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {user.role === "project_manager" && (
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Add Project for Developer</h3>
              {loadingProjects && (
                <span className="text-xs text-slate-500">Loading...</span>
              )}
            </div>
            <form className="grid md:grid-cols-2 gap-3" onSubmit={handleCreateProject}>
              <div className="space-y-1 md:col-span-2">
                <label className="text-sm font-medium">Select Developer</label>
                <select
                  className="input"
                  value={projDev}
                  onChange={(e) => setProjDev(e.target.value)}
                  required
                >
                  <option value="">Choose developer</option>
                  {developers.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Project Name</label>
                <input
                  className="input"
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  required
                  placeholder="Project title"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  className="input"
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Short description"
                />
              </div>
              {error && <p className="text-sm text-red-600 md:col-span-2">{error}</p>}
              {message && (
                <p className="text-sm text-green-600 md:col-span-2">{message}</p>
              )}
              <div className="md:col-span-2">
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        )}

        {user.role === "developer" && (
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">My Tasks</h3>
                <p className="text-xs text-slate-600">
                  Filter by status/priority or search by name/project.
                </p>
              </div>
              {loadingTasks && (
                <span className="text-xs text-slate-500">Loading...</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <select
                className="input max-w-[160px]"
                value={devStatusFilter}
                onChange={(e) => setDevStatusFilter(e.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="todo">Pending</option>
                <option value="in_progress">Working</option>
                <option value="completed">Completed</option>
              </select>
              <select
                className="input max-w-[160px]"
                value={devPriorityFilter}
                onChange={(e) => setDevPriorityFilter(e.target.value)}
              >
                <option value="all">All priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input
                className="input max-w-[220px]"
                placeholder="Search task or project"
                value={devSearch}
                onChange={(e) => setDevSearch(e.target.value)}
              />
              <div className="text-xs text-slate-600 ml-auto">
                Total: {filteredDevTasks.length} | Pending:{" "}
                {filteredDevTasks.filter((t) => t.status === "todo").length} | Working:{" "}
                {filteredDevTasks.filter((t) => t.status === "in_progress").length} |
                Done: {filteredDevTasks.filter((t) => t.status === "completed").length}
              </div>
            </div>

            {filteredDevTasks.length === 0 && (
              <p className="text-sm text-slate-600">No tasks match your filters.</p>
            )}

            <div className="space-y-2">
              {filteredDevTasks.map((t) => (
                <div
                  key={t._id}
                  className="flex flex-col gap-2 border rounded-xl px-3 py-3 bg-white"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-slate-500">
                        {t.description || "No description"}
                      </p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-slate-100 capitalize">
                      {t.priority || "medium"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span>Project: {t.project?.name || t.project || "N/A"}</span>
                    <span>Status:</span>
                    <select
                      className="input max-w-[150px]"
                      value={t.status}
                      onChange={(e) => handleStatusChange(t._id, e.target.value)}
                    >
                      <option value="todo">Pending</option>
                      <option value="in_progress">Working</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {user.role === "project_manager" && (
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Developers' Tasks Overview</h3>
              {loadingTasks && (
                <span className="text-xs text-slate-500">Loading...</span>
              )}
            </div>
            {developers.length === 0 && (
              <p className="text-sm text-slate-600">No developers yet.</p>
            )}
            <div className="space-y-3">
              {developers.map((d) => (
                <div
                  key={d._id}
                  className="border rounded-xl px-3 py-3 bg-white space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.email}</p>
                    </div>
                    <span className="text-xs text-slate-600">
                      Tasks: {devTasks(d._id).length}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {devTasks(d._id).map((t) => (
                      <div
                        key={t._id}
                        className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-2 py-1"
                      >
                        <span className="font-medium">{t.name}</span>
                        <span className="text-slate-600 capitalize">
                          {t.status === "todo"
                            ? "Pending"
                            : t.status === "in_progress"
                              ? "Working"
                              : "Completed"}
                        </span>
                      </div>
                    ))}
                    {devTasks(d._id).length === 0 && (
                      <p className="text-xs text-slate-500">No tasks assigned.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

