import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import {
  createTask as createTaskRequest,
  getEmployees,
  getMyTasks,
  getTaskStats,
  getTasks,
  loginRequest,
  updateTaskStatus as updateStatusRequest,
} from "./task-api";

export type TaskPriority = "High" | "Medium" | "Low";
export type TaskStatus = "Not Started" | "Pending / In Progress" | "Completed";
export type Role = "admin" | "employee";

export interface UserSession { id: string; name: string; email: string; role: Role; token: string; }
export interface Employee { id: string; name: string; email: string; }
export interface Task { id: string; title: string; description: string; assignedEmployee: Employee; priority: TaskPriority; status: TaskStatus; createdAt: string; updatedAt: string; }
export interface TaskStats { total: number; notStarted: number; inProgress: number; completed: number; }
export interface TaskPage { tasks: Task[]; currentPage: number; totalPages: number; totalTasks: number; }

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255, "Email is too long"),
  password: z.string().min(1, "Password is required").max(128, "Password is too long"),
  role: z.enum(["admin", "employee"]),
});

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(120, "Task title must be under 120 characters"),
  description: z.string().trim().min(1, "Description is required").max(1000, "Description must be under 1,000 characters"),
  assignedEmployee: z.string().min(1, "Choose an employee"),
  priority: z.enum(["High", "Medium", "Low"]),
});

// ─── Seed data (fallback when API is not configured) ──────────────────────────
const employeesSeed: Employee[] = [
  { id: "emp-1", name: "Ava Rodriguez", email: "ava@example.com" },
  { id: "emp-2", name: "Noah Williams", email: "noah@example.com" },
  { id: "emp-3", name: "Mia Chen", email: "mia@example.com" },
];

const now = Date.now();
const tasksSeed: Task[] = [
  { id: "task-1", title: "Refresh onboarding checklist", description: "Audit the new hire checklist and bring the documentation in line with the latest process.", assignedEmployee: employeesSeed[0], priority: "High", status: "Pending / In Progress", createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(), updatedAt: new Date(now - 1000 * 60 * 38).toISOString() },
  { id: "task-2", title: "Prepare Q3 customer report", description: "Compile retention and satisfaction highlights for the quarterly customer review.", assignedEmployee: employeesSeed[1], priority: "Medium", status: "Not Started", createdAt: new Date(now - 1000 * 60 * 60 * 44).toISOString(), updatedAt: new Date(now - 1000 * 60 * 60 * 44).toISOString() },
  { id: "task-3", title: "QA mobile navigation", description: "Check the responsive navigation states across the current mobile breakpoints.", assignedEmployee: employeesSeed[2], priority: "Low", status: "Completed", createdAt: new Date(now - 1000 * 60 * 60 * 70).toISOString(), updatedAt: new Date(now - 1000 * 60 * 60 * 4).toISOString() },
  { id: "task-4", title: "Map customer feedback themes", description: "Group the latest interview notes into actionable themes for the product team.", assignedEmployee: employeesSeed[0], priority: "Medium", status: "Pending / In Progress", createdAt: new Date(now - 1000 * 60 * 60 * 91).toISOString(), updatedAt: new Date(now - 1000 * 60 * 60 * 16).toISOString() },
  { id: "task-5", title: "Archive old project files", description: "Move completed project artifacts into the approved archive and verify permissions.", assignedEmployee: employeesSeed[1], priority: "Low", status: "Not Started", createdAt: new Date(now - 1000 * 60 * 60 * 125).toISOString(), updatedAt: new Date(now - 1000 * 60 * 60 * 125).toISOString() },
  { id: "task-6", title: "Update release notes", description: "Write the customer-facing release notes for the next version of the workspace.", assignedEmployee: employeesSeed[2], priority: "High", status: "Completed", createdAt: new Date(now - 1000 * 60 * 60 * 150).toISOString(), updatedAt: new Date(now - 1000 * 60 * 60 * 21).toISOString() },
];

// ─── Session Persistence Helpers ──────────────────────────────────────────────
const SESSION_KEY = "taskflow_session";

function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

function saveSession(session: UserSession | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

// ─── Context Types ────────────────────────────────────────────────────────────
interface TaskAppContextValue {
  session: UserSession | null;
  employees: Employee[];
  tasks: Task[];
  stats: TaskStats;
  loading: boolean;
  signingIn: boolean;
  search: string;
  setSearch: (value: string) => void;
  page: number;
  setPage: (value: number) => void;
  totalPages: number;
  totalTasks: number;
  login: (values: z.infer<typeof loginSchema>) => Promise<UserSession>;
  logout: () => void;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  assignTask: (values: z.infer<typeof taskSchema>) => Promise<void>;
  filteredTasks: Task[];
  refreshStats: () => Promise<void>;
  /** True when VITE_API_URL is configured and the app talks to a real backend */
  apiEnabled: boolean;
}

const TaskAppContext = createContext<TaskAppContextValue | null>(null);

export function TaskAppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [session, setSession] = useState<UserSession | null>(loadSession);
  const apiEnabled = Boolean(import.meta.env.VITE_API_URL);

  // When a real API is configured, start with empty arrays to prevent a flash of
  // demo seed data before the first real fetch resolves.
  const [employees, setEmployees] = useState<Employee[]>(apiEnabled ? [] : employeesSeed);
  const [tasks, setTasks] = useState<Task[]>(apiEnabled ? [] : tasksSeed);
  const [stats, setStats] = useState<TaskStats>({ total: 0, notStarted: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [search, setSearchState] = useState("");
  const [page, setPageState] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const PAGE_SIZE = 5;

  // ─── Load admin data (tasks + employees + stats) when page/search changes ──
  useEffect(() => {
    if (!session || !apiEnabled || session.role !== "admin") return;
    let active = true;

    const loadAdminData = async () => {
      setLoading(true);
      try {
        const [nextEmployees, taskPage] = await Promise.all([
          getEmployees(session.token),
          getTasks(session.token, { page, limit: PAGE_SIZE, search: search.trim() || undefined }),
        ]);
        if (!active) return;
        setEmployees(nextEmployees);
        setTasks(taskPage.tasks);
        setTotalPages(taskPage.totalPages);
        setTotalTasks(taskPage.totalTasks);
      } catch {
        if (active) toast.error("Could not reach the TaskFlow API. Showing workspace preview.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAdminData();
    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiEnabled, session, page, search]);

  // ─── Load admin stats separately ──────────────────────────────────────────
  useEffect(() => {
    if (!session || !apiEnabled || session.role !== "admin") return;
    let active = true;

    getTaskStats(session.token)
      .then((s) => { if (active) setStats(s); })
      .catch(() => {/* stats are non-critical */});

    return () => { active = false; };
  }, [apiEnabled, session, tasks]); // re-fetch stats when tasks list changes

  // ─── Load employee's own tasks ────────────────────────────────────────────
  useEffect(() => {
    if (!session || !apiEnabled || session.role !== "employee") return;
    let active = true;
    setLoading(true);

    getMyTasks(session.token)
      .then((myTasks) => { if (active) setTasks(myTasks); })
      .catch(() => { if (active) toast.error("Could not load your tasks. Showing preview data."); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [apiEnabled, session]);

  const refreshStats = async () => {
    if (!session || !apiEnabled) return;
    try {
      const s = await getTaskStats(session.token);
      setStats(s);
    } catch {/* non-critical */}
  };

  // ─── Login ────────────────────────────────────────────────────────────────
  const login = async (values: z.infer<typeof loginSchema>) => {
    setSigningIn(true);
    try {
      let nextSession: UserSession;
      if (apiEnabled) {
        nextSession = await loginRequest(values.email, values.password, values.role);
      } else {
        const demoUser =
          values.role === "admin"
            ? { id: "admin-1", name: "Admin User", email: "admin@example.com" }
            : employeesSeed.find((e) => e.email === values.email) ?? { id: "emp-1", name: "Ava Rodriguez", email: "ava@example.com" };
        const validDemo =
          (values.role === "admin" && values.email === "admin@example.com" && values.password === "Admin@123") ||
          (values.role === "employee" && values.password === "Employee@123");
        if (!validDemo) throw new Error("Invalid demo credentials");
        nextSession = { ...demoUser, role: values.role, token: "demo-session" };
      }
      setSession(nextSession);
      saveSession(nextSession);
      toast.success(`Welcome back, ${nextSession.name.split(" ")[0]}`);
      return nextSession;
    } catch (error) {
      const message = axiosErrorMessage(error);
      toast.error(message);
      throw error;
    } finally {
      setSigningIn(false);
    }
  };

  // ─── Logout ───────────────────────────────────────────────────────────────
  const logout = () => {
    setSession(null);
    saveSession(null);
    setSearchState("");
    setPageState(1);
    // Reset to seed data in demo mode, empty arrays in API mode
    setTasks(apiEnabled ? [] : tasksSeed);
    setEmployees(apiEnabled ? [] : employeesSeed);
    navigate({ to: "/login", replace: true });
  };

  // ─── Update Task Status ───────────────────────────────────────────────────
  const updateTaskStatus = async (id: string, status: TaskStatus) => {
    if (!session) throw new Error("You must be signed in");
    const task = tasks.find((item) => item.id === id);
    if (!task) throw new Error("Task not found");
    if (apiEnabled) {
      const updated = await updateStatusRequest(session.token, id, status);
      setTasks((current) => current.map((item) => (item.id === id ? updated : item)));
    } else {
      setTasks((current) =>
        current.map((item) => (item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item))
      );
    }
    toast.success("Task status updated");
    // Refresh stats after status change (admin only)
    if (session.role === "admin") await refreshStats();
  };

  // ─── Assign Task ──────────────────────────────────────────────────────────
  const assignTask = async (values: z.infer<typeof taskSchema>) => {
    if (!session) throw new Error("You must be signed in");
    const employee = employees.find((item) => item.id === values.assignedEmployee);
    if (!employee) throw new Error("Employee not found");
    if (apiEnabled) {
      const created = await createTaskRequest(session.token, values);
      setTasks((current) => [created, ...current]);
    } else {
      const timestamp = new Date().toISOString();
      setTasks((current) => [
        {
          id: `task-${Date.now()}`,
          title: values.title.trim(),
          description: values.description.trim(),
          assignedEmployee: employee,
          priority: values.priority,
          status: "Not Started",
          createdAt: timestamp,
          updatedAt: timestamp,
        },
        ...current,
      ]);
    }
    toast.success("Task assigned successfully");
    await refreshStats();
  };

  // ─── Filtered Tasks (local search when API disabled) ─────────────────────
  const filteredTasks = useMemo(() => {
    if (apiEnabled) return tasks; // server already filtered
    const query = search.trim().toLowerCase();
    if (!query) return tasks;
    return tasks.filter((task) =>
      `${task.title} ${task.description} ${task.assignedEmployee.name} ${task.assignedEmployee.email}`
        .toLowerCase()
        .includes(query)
    );
  }, [search, tasks, apiEnabled]);

  const setSearch = (value: string) => {
    setSearchState(value);
    setPageState(1);
  };

  const setPage = (value: number) => setPageState(value);

  return (
    <TaskAppContext.Provider
      value={{
        session,
        employees,
        tasks,
        stats,
        loading,
        signingIn,
        search,
        setSearch,
        page,
        setPage,
        totalPages: apiEnabled ? totalPages : Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE)),
        totalTasks: apiEnabled ? totalTasks : filteredTasks.length,
        login,
        logout,
        updateTaskStatus,
        assignTask,
        filteredTasks,
        refreshStats,
        apiEnabled,
      }}
    >
      {children}
    </TaskAppContext.Provider>
  );
}

export function useTaskApp() {
  const context = useContext(TaskAppContext);
  if (!context) throw new Error("useTaskApp must be used inside TaskAppProvider");
  return context;
}

export function TaskAppRoot({ children }: { children: ReactNode }) {
  return <TaskAppProvider>{children}</TaskAppProvider>;
}

function axiosErrorMessage(error: unknown) {
  if (error instanceof Error && error.message === "Invalid demo credentials") return "Those demo credentials are not valid.";
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return "Something went wrong. Please try again.";
}