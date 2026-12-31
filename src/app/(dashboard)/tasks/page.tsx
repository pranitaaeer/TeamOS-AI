
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";

import {
  Plus,
  Search,
  MoreHorizontal,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListTodo,
  X,
  Circle,
  AlertCircle,
  LayoutGrid,
  Trash2,
  FolderKanban,
} from "lucide-react";

type TaskStatus = "To Do" | "In Progress" | "In Review" | "Completed";
type Priority = "High" | "Medium" | "Low" | "Urgent";

type Project = {
  _id: string;
  name: string;
};

type Task = {
  id: string;
  title: string;
  description: string;
  projectId: string;
  project: string;
  status: TaskStatus;
  priority: Priority;
  assignee: string;
  dueDate: string;
};

const columns: {
  id: TaskStatus;
  color: string;
  dot: string;
}[] = [
  { id: "To Do", color: "text-zinc-300", dot: "bg-zinc-400" },
  { id: "In Progress", color: "text-blue-400", dot: "bg-blue-400" },
  { id: "In Review", color: "text-orange-400", dot: "bg-orange-400" },
  { id: "Completed", color: "text-emerald-400", dot: "bg-emerald-400" },
];

const priorityStyles: Record<Priority, string> = {
  High: "bg-red-500/10 text-red-400",
  Medium: "bg-orange-500/10 text-orange-400",
  Low: "bg-blue-500/10 text-blue-400",
  Urgent: "bg-purple-500/10 text-purple-400",
};

const avatarColors = [
  "bg-violet-500/20 text-violet-300",
  "bg-blue-500/20 text-blue-300",
  "bg-emerald-500/20 text-emerald-300",
  "bg-pink-500/20 text-pink-300",
];

function formatStatus(status: string): TaskStatus {
  const statuses: Record<string, TaskStatus> = {
    todo: "To Do",
    "in-progress": "In Progress",
    "in-review": "In Review",
    completed: "Completed",
  };

  return statuses[status] || "To Do";
}

function apiStatus(status: TaskStatus) {
  const statuses: Record<TaskStatus, string> = {
    "To Do": "todo",
    "In Progress": "in-progress",
    "In Review": "in-review",
    Completed: "completed",
  };

  return statuses[status];
}

function formatPriority(priority: string): Priority {
  const priorities: Record<string, Priority> = {
    high: "High",
    medium: "Medium",
    low: "Low",
    urgent: "Urgent",
  };

  return priorities[priority] || "Medium";
}

function formatDate(date?: string) {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [workspaceId, setWorkspaceId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState("");

  const loadTasks = async (currentWorkspaceId: string) => {
    const response = await fetch(
      `/api/tasks?workspaceId=${currentWorkspaceId}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch tasks");
    }

    const projectMap = new Map(
      projects.map((project) => [project._id, project.name])
    );

    const formattedTasks: Task[] = (data.tasks || []).map(
      (task: {
        _id: string;
        title: string;
        description?: string;
        project: string | { _id: string };
        status: string;
        priority: string;
        assignedTo?: string | null;
        dueDate?: string;
      }) => {
        const taskProjectId =
          typeof task.project === "string"
            ? task.project
            : task.project?._id;

        return {
          id: task._id,
          title: task.title,
          description: task.description || "",
          projectId: taskProjectId || "",
          project: projectMap.get(taskProjectId || "") || "Project",
          status: formatStatus(task.status),
          priority: formatPriority(task.priority),
          assignee: task.assignedTo ? "Assigned" : "Unassigned",
          dueDate: formatDate(task.dueDate),
        };
      }
    );

    setTasks(formattedTasks);
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true);
        setError("");

        const workspaceResponse = await fetch("/api/workspaces");
        const workspaceData = await workspaceResponse.json();

        if (!workspaceResponse.ok) {
          throw new Error(
            workspaceData.message || "Failed to fetch workspaces"
          );
        }

        const workspaces = workspaceData.workspaces || [];

        if (workspaces.length === 0) {
          setProjects([]);
          setTasks([]);
          return;
        }

        const currentWorkspaceId = workspaces[0]._id;
        setWorkspaceId(currentWorkspaceId);

        const projectResponse = await fetch(
          `/api/projects?workspaceId=${currentWorkspaceId}`
        );

        const projectData = await projectResponse.json();

        if (!projectResponse.ok) {
          throw new Error(
            projectData.message || "Failed to fetch projects"
          );
        }

        const availableProjects: Project[] = projectData.projects || [];
        setProjects(availableProjects);

        const taskResponse = await fetch(
          `/api/tasks?workspaceId=${currentWorkspaceId}`
        );

        const taskData = await taskResponse.json();

        if (!taskResponse.ok) {
          throw new Error(taskData.message || "Failed to fetch tasks");
        }

        const projectMap = new Map(
          availableProjects.map((project) => [
            project._id,
            project.name,
          ])
        );

        setTasks(
          (taskData.tasks || []).map(
            (task: {
              _id: string;
              title: string;
              description?: string;
              project: string | { _id: string };
              status: string;
              priority: string;
              assignedTo?: string | null;
              dueDate?: string;
            }) => {
              const taskProjectId =
                typeof task.project === "string"
                  ? task.project
                  : task.project?._id;

              return {
                id: task._id,
                title: task.title,
                description: task.description || "",
                projectId: taskProjectId || "",
                project:
                  projectMap.get(taskProjectId || "") || "Project",
                status: formatStatus(task.status),
                priority: formatPriority(task.priority),
                assignee: task.assignedTo ? "Assigned" : "Unassigned",
                dueDate: formatDate(task.dueDate),
              };
            }
          )
        );

        if (availableProjects.length > 0) {
          setProjectId(availableProjects[0]._id);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.project.toLowerCase().includes(search.toLowerCase());

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) return;

    const newStatus = destination.droppableId as TaskStatus;
    const previousTasks = tasks;

    setTasks((current) =>
      current.map((task) =>
        task.id === draggableId
          ? { ...task, status: newStatus }
          : task
      )
    );

    try {
      const response = await fetch(`/api/tasks/${draggableId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: apiStatus(newStatus),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update task status");
      }
    } catch (err) {
      setTasks(previousTasks);
      setError(
        err instanceof Error ? err.message : "Failed to update task"
      );
    }
  };

  const createTask = async () => {
    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!projectId) {
      setError("Please create a project first.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId,
          title: title.trim(),
          description: description.trim(),
          status: "todo",
          priority: priority.toLowerCase(),
          dueDate: dueDate || undefined,
          labels: [],
          subtasks: [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create task");
      }

      const selectedProject = projects.find(
        (project) => project._id === projectId
      );

      const newTask = data.task;

      setTasks((current) => [
        {
          id: newTask._id,
          title: newTask.title,
          description: newTask.description || "",
          projectId,
          project: selectedProject?.name || "Project",
          status: formatStatus(newTask.status),
          priority: formatPriority(newTask.priority),
          assignee: newTask.assignedTo ? "Assigned" : "Unassigned",
          dueDate: formatDate(newTask.dueDate),
        },
        ...current,
      ]);

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");
      setShowModal(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create task"
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete task");
      }

      setTasks((current) =>
        current.filter((task) => task.id !== id)
      );

      setSelectedTask(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete task"
      );
    }
  };

  const stats = [
    {
      label: "Total Tasks",
      value: tasks.length,
      icon: ListTodo,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "In Progress",
      value: tasks.filter((task) => task.status === "In Progress").length,
      icon: Clock3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "In Review",
      value: tasks.filter((task) => task.status === "In Review").length,
      icon: AlertCircle,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      label: "Completed",
      value: tasks.filter((task) => task.status === "Completed").length,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!workspaceId) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-white/[0.07] bg-[#101117] p-8 text-center">
        <FolderKanban size={32} className="text-violet-400" />
        <h2 className="mt-4 text-lg font-semibold text-white">
          No workspace found
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          Create a workspace before managing tasks.
        </p>
        <a
          href="/workspaces"
          className="mt-5 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
        >
          Create Workspace
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
            <LayoutGrid size={14} />
            Task Management
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Tasks
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Organize work, manage priorities and track team progress.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowModal(true);
          }}
          disabled={projects.length === 0}
          className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Create Task
        </button>
      </section>

      {error && !showModal && (
        <div className="flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {error}
          <button onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.07] bg-[#101117] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500">{stat.label}</p>
                <div className={`rounded-lg p-2 ${stat.bg}`}>
                  <Icon size={18} className={stat.color} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-semibold text-white">
                {stat.value}
              </h2>
              <p className="mt-1 text-[10px] text-zinc-600">
                Workspace tasks
              </p>
            </div>
          );
        })}
      </section>

      {/* Board toolbar */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-semibold text-white">
              Task Board
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Drag and drop tasks to update their status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex min-w-[190px] items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101117] px-3 py-2.5 sm:w-[240px]">
              <Search size={15} className="text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-white/[0.08] bg-[#101117] px-3 py-2.5 text-xs text-zinc-300 outline-none"
            >
              <option value="All">All priorities</option>
              <option value="Urgent">Urgent priority</option>
              <option value="High">High priority</option>
              <option value="Medium">Medium priority</option>
              <option value="Low">Low priority</option>
            </select>
          </div>
        </div>
      </section>

      {/* Kanban board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.id
            );

            return (
              <div
                key={column.id}
                className="min-w-0 rounded-xl border border-white/[0.06] bg-[#0d0e14] p-3"
              >
                <div className="mb-4 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${column.dot}`} />
                    <h3 className={`text-xs font-semibold ${column.color}`}>
                      {column.id}
                    </h3>
                    <span className="rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-zinc-500">
                      {columnTasks.length}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setError("");
                      setShowModal(true);
                    }}
                    aria-label={`Add task to ${column.id}`}
                    className="rounded-md p-1 text-zinc-500 hover:bg-white/[0.05] hover:text-white"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[220px] space-y-3 rounded-lg transition ${
                        snapshot.isDraggingOver
                          ? "bg-violet-500/[0.06]"
                          : ""
                      }`}
                    >
                      {columnTasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <article
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                              }}
                              onClick={() => setSelectedTask(task)}
                              className={`cursor-grab rounded-lg border border-white/[0.07] bg-[#15161e] p-4 transition hover:border-violet-500/25 ${
                                snapshot.isDragging
                                  ? "rotate-1 border-violet-500/40 shadow-2xl"
                                  : ""
                              }`}
                            >
                              <div className="mb-3 flex items-center justify-between">
                                <span
                                  className={`rounded-md px-2 py-1 text-[9px] font-medium ${priorityStyles[task.priority]}`}
                                >
                                  {task.priority} Priority
                                </span>

                                <MoreHorizontal
                                  size={16}
                                  className="text-zinc-600"
                                />
                              </div>

                              <h4 className="text-xs font-semibold leading-5 text-zinc-200">
                                {task.title}
                              </h4>

                              <p className="mt-2 line-clamp-2 text-[10px] leading-4 text-zinc-500">
                                {task.description}
                              </p>

                              <div className="mt-4 flex items-center gap-1.5">
                                <FolderKanban
                                  size={12}
                                  className="text-zinc-600"
                                />
                                <span className="truncate text-[10px] text-zinc-500">
                                  {task.project}
                                </span>
                              </div>

                              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                                <span className="text-[9px] text-zinc-500">
                                  {task.assignee}
                                </span>

                                <span className="flex items-center gap-1 text-[9px] text-zinc-500">
                                  <CalendarDays size={11} />
                                  {task.dueDate}
                                </span>
                              </div>
                            </article>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}

                      {columnTasks.length === 0 && (
                        <div className="flex min-h-[170px] flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.07] text-center">
                          <Circle size={20} className="text-zinc-700" />
                          <p className="mt-2 text-[10px] text-zinc-600">
                            No tasks here
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>

                <button
                  onClick={() => {
                    setError("");
                    setShowModal(true);
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/[0.08] py-2.5 text-[10px] font-medium text-zinc-500 transition hover:border-violet-500/30 hover:text-violet-400"
                >
                  <Plus size={13} />
                  Add task
                </button>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Create task modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowModal(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#12131b] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create New Task
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Add a task to your workspace board.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.05] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Task title *
                </label>
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setError("");
                  }}
                  placeholder="What needs to be done?"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Add more details about this task..."
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Project *
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none"
                  >
                    {projects.map((project) => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as Priority)
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Due date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400">{error}</p>
              )}

              <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-5">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  disabled={saving}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/[0.04] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={createTask}
                  disabled={saving || projects.length === 0}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
                >
                  <Plus size={15} />
                  {saving ? "Creating..." : "Create Task"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task details modal */}
      {selectedTask && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTask(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12131b] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-violet-400">
                TASK DETAILS
              </span>
              <button
                onClick={() => setSelectedTask(null)}
                aria-label="Close task details"
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.05] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-white">
              {selectedTask.title}
            </h2>

            <p className="mt-2 text-xs leading-6 text-zinc-400">
              {selectedTask.description || "No description provided."}
            </p>

            <div className="mt-5 space-y-4 border-t border-white/[0.07] pt-5">
              <div className="flex justify-between gap-4 text-xs">
                <span className="text-zinc-500">Project</span>
                <span className="text-right text-zinc-200">
                  {selectedTask.project}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-zinc-500">Status</span>
                <span className="text-violet-400">
                  {selectedTask.status}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-zinc-500">Priority</span>
                <span className="text-zinc-200">
                  {selectedTask.priority}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-zinc-500">Assignee</span>
                <span className="text-zinc-200">
                  {selectedTask.assignee}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-zinc-500">Due date</span>
                <span className="text-zinc-200">
                  {selectedTask.dueDate}
                </span>
              </div>
            </div>

            <button
              onClick={() => deleteTask(selectedTask.id)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 py-2.5 text-xs font-medium text-red-400 transition hover:bg-red-500/15"
            >
              <Trash2 size={14} />
              Delete Task
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
