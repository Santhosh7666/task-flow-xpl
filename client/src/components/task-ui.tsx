import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useTaskApp,
  loginSchema,
  taskSchema,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/task-app";

const statusOptions: TaskStatus[] = ["Not Started", "Pending / In Progress", "Completed"];
const priorityOptions: TaskPriority[] = ["High", "Medium", "Low"];

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export function LoginPage() {
  const { session, login, signingIn } = useTaskApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin@123");
  const [role, setRole] = useState<"admin" | "employee">("admin");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (session)
      navigate({ to: session.role === "admin" ? "/admin/dashboard" : "/employee/dashboard", replace: true });
  }, [navigate, session]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = loginSchema.safeParse({ email, password, role });
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    try {
      const nextSession = await login(result.data);
      navigate({ to: nextSession.role === "admin" ? "/admin/dashboard" : "/employee/dashboard", replace: true });
    } catch {
      /* toast carries the user-facing error */
    }
  };

  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(420px,0.9fr)_1.1fr]">
      {/* ── Brand panel (desktop only) ── */}
      <section className="relative hidden overflow-hidden bg-sidebar px-12 py-12 text-sidebar-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10 flex items-center gap-3 text-sm font-semibold tracking-wide">
          <span className="grid size-9 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <Sparkles className="size-4" />
          </span>{" "}
          TASKFLOW
        </div>
        <div className="relative z-10 max-w-lg pb-16">
          <p className="mb-6 text-xs font-bold uppercase tracking-[0.24em] text-sidebar-primary">
            OPERATIONS WORKSPACE
          </p>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-tight text-sidebar-foreground">
            Move work forward, together.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-sidebar-foreground/65">
            A clear command center for assigning work, keeping momentum visible, and celebrating progress.
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm text-sidebar-foreground/75">
            <div className="flex -space-x-2">
              <span className="grid size-8 place-items-center rounded-full border-2 border-sidebar bg-brand-soft text-xs font-bold text-foreground">
                AR
              </span>
              <span className="grid size-8 place-items-center rounded-full border-2 border-sidebar bg-warning-soft text-xs font-bold text-foreground">
                NW
              </span>
              <span className="grid size-8 place-items-center rounded-full border-2 border-sidebar bg-success-soft text-xs font-bold text-foreground">
                MC
              </span>
            </div>
            <span>Teams are shipping with clarity</span>
          </div>
        </div>
        <p className="relative z-10 text-xs text-sidebar-foreground/45">© 2026 TaskFlow · Built for focused teams</p>
        <div className="pointer-events-none absolute -bottom-40 -right-40 size-[520px] rounded-full border border-sidebar-foreground/10" />
        <div className="pointer-events-none absolute bottom-12 right-10 size-[360px] rounded-full border border-sidebar-foreground/10" />
      </section>

      {/* ── Login form panel ── */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[420px] animate-rise-in">
          <div className="mb-9">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">WELCOME BACK</p>
            <h2 className="text-3xl font-semibold tracking-tight">Sign in to your workspace</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Pick up where you left off and keep your team in sync.
            </p>
          </div>

          <form className="space-y-5" onSubmit={submit} noValidate>
            <Field label="Work email" error={errors.email} htmlFor="login-email">
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
              />
            </Field>

            <Field label="Password" error={errors.password} htmlFor="login-password">
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            <Field label="Sign in as" error={errors.role} htmlFor="login-role">
              <div className="grid grid-cols-2 gap-2 rounded-md bg-muted p-1" role="group" aria-label="Role selection">
                {(["admin", "employee"] as const).map((option) => (
                  <Button
                    type="button"
                    key={option}
                    variant={role === option ? "default" : "ghost"}
                    className="h-9 capitalize"
                    onClick={() => setRole(option)}
                    aria-pressed={role === option}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </Field>

            <Button className="mt-2 h-11 w-full" size="lg" disabled={signingIn}>
              {signingIn ? "Signing in…" : "Sign in"}
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="mt-8 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
            <p className="font-medium text-foreground">Demo access</p>
            <p>Admin: admin@example.com / Admin@123</p>
            <p>Employee: ava@example.com / Employee@123</p>
          </div>
        </div>
      </section>
    </main>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
export function AdminDashboard() {
  const app = useTaskApp();
  const navigate = useNavigate();
  const [assignOpen, setAssignOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [localSearch, setLocalSearch] = useState(app.search);
  useRoleGuard("admin");

  // Debounce search — prevents an API call on every keystroke
  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      app.setSearch(value); // resets page to 1 inside setSearch
    }, 300);
  };

  const clearSearch = () => {
    setLocalSearch("");
    app.setSearch("");
  };

  // Derived stats from MongoDB (via refreshStats) or local count
  const displayStats = app.apiEnabled
    ? app.stats
    : {
        total: app.tasks.length,
        notStarted: app.tasks.filter((t) => t.status === "Not Started").length,
        inProgress: app.tasks.filter((t) => t.status === "Pending / In Progress").length,
        completed: app.tasks.filter((t) => t.status === "Completed").length,
      };

  return (
    <AppShell role="admin" active="dashboard" mobileNav={mobileNav} setMobileNav={setMobileNav} onLogout={app.logout}>
      <PageIntro
        eyebrow="OVERVIEW"
        title={`Good morning, ${app.session?.name.split(" ")[0] ?? "Admin"}`}
        description="Here's what's moving across your team today."
        action={
          <Button onClick={() => setAssignOpen(true)}>
            <Plus className="size-4" /> Assign task
          </Button>
        }
      />

      {/* ── Statistics Cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total tasks"
          value={displayStats.total}
          detail="Across your workspace"
          icon={<ClipboardCheck className="size-5" />}
          tone="brand"
        />
        <StatCard
          label="Not started"
          value={displayStats.notStarted}
          detail="Ready to pick up"
          icon={<Clock3 className="size-5" />}
          tone="neutral"
        />
        <StatCard
          label="In progress"
          value={displayStats.inProgress}
          detail="Currently moving"
          icon={<SlidersHorizontal className="size-5" />}
          tone="warning"
        />
        <StatCard
          label="Completed"
          value={displayStats.completed}
          detail="Nice work, team"
          icon={<CheckCircle2 className="size-5" />}
          tone="success"
        />
      </div>

      {/* ── Tasks Table ── */}
      <section className="mt-8 overflow-hidden rounded-lg border border-border bg-card shadow-soft animate-rise-in animate-rise-in-delay-2">
        {/* Table header with search */}
        <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold tracking-tight">All tasks</h2>
            <p className="mt-1 text-xs text-muted-foreground">Keep an eye on the details that matter.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search tasks or people…"
              className="pl-9 pr-8"
              aria-label="Search tasks or people"
            />
            {localSearch && (
              <button
                className="search-clear"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="w-full text-left text-sm" aria-label="Task list">
            <thead className="bg-surface-subtle text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Task</th>
                <th scope="col" className="px-4 py-3 font-semibold">Assignee</th>
                <th scope="col" className="px-4 py-3 font-semibold">Priority</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Created</th>
                <th scope="col" className="px-4 py-3 font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {app.loading ? (
                <SkeletonRows cols={6} rows={5} />
              ) : app.tasks.length ? (
                app.tasks.map((task) => <TaskRow key={task.id} task={task} />)
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-16">
                    <EmptyState
                      title={localSearch ? "No tasks match your search" : "No tasks yet"}
                      description={
                        localSearch
                          ? "Try a different keyword or clear the search."
                          : "Assign a task to get your team moving."
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-border px-5 py-4 text-xs text-muted-foreground">
          <span>
            {app.tasks.length
              ? `Showing ${(app.page - 1) * 5 + 1}–${Math.min(app.page * 5, app.totalTasks)} of ${app.totalTasks}`
              : "No results"}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous page"
              disabled={app.page === 1 || app.loading}
              onClick={() => app.setPage(app.page - 1)}
            >
              <ChevronLeft />
            </Button>
            <span className="min-w-16 text-center font-medium text-foreground">
              Page {app.page} / {app.totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next page"
              disabled={app.page === app.totalPages || app.loading}
              onClick={() => app.setPage(app.page + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      </section>

      {assignOpen && (
        <AssignTaskModal
          onClose={() => {
            setAssignOpen(false);
          }}
        />
      )}
    </AppShell>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EMPLOYEE DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
export function EmployeeDashboard() {
  const app = useTaskApp();
  const [mobileNav, setMobileNav] = useState(false);
  useRoleGuard("employee");

  // Backend already filters tasks to this employee only
  const myTasks = app.tasks;

  return (
    <AppShell role="employee" active="my tasks" mobileNav={mobileNav} setMobileNav={setMobileNav} onLogout={app.logout}>
      <PageIntro
        eyebrow="MY WORK"
        title={`Welcome, ${app.session?.name.split(" ")[0] ?? "there"}`}
        description="Your assigned work, all in one place."
      />

      {/* ── Summary counts ── */}
      <div className="mb-8 flex flex-wrap gap-3">
        <MiniSummary label="Assigned" value={myTasks.length} />
        <MiniSummary label="In progress" value={myTasks.filter((t) => t.status === "Pending / In Progress").length} />
        <MiniSummary label="Completed" value={myTasks.filter((t) => t.status === "Completed").length} />
      </div>

      {/* ── Task cards or loading/empty state ── */}
      {app.loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-5">
              <div className="skeleton mb-3 h-4 w-24 rounded" />
              <div className="skeleton mb-2 h-6 w-3/4 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton mt-2 h-4 w-2/3 rounded" />
            </div>
          ))}
        </div>
      ) : myTasks.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {myTasks.map((task, index) => (
            <EmployeeTaskCard key={task.id} task={task} index={index} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tasks assigned"
          description="New work assigned to you will appear here."
        />
      )}
    </AppShell>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INTERNAL HOOKS & HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function useRoleGuard(role: "admin" | "employee") {
  const { session } = useTaskApp();
  const navigate = useNavigate();
  useEffect(() => {
    if (!session) navigate({ to: "/login", replace: true });
    else if (session.role !== role)
      navigate({ to: role === "admin" ? "/employee/dashboard" : "/admin/dashboard", replace: true });
  }, [navigate, role, session]);
}

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
function AppShell({
  role,
  active,
  mobileNav,
  setMobileNav,
  onLogout,
  children,
}: {
  role: "admin" | "employee";
  active: string;
  mobileNav: boolean;
  setMobileNav: (open: boolean) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const { session } = useTaskApp();

  const navItems =
    role === "admin"
      ? [{ label: "Dashboard", icon: LayoutDashboard, to: "/admin/dashboard" as const }]
      : [{ label: "My tasks", icon: ClipboardCheck, to: "/employee/dashboard" as const }];

  const userInitials = session?.name
    ? session.name
        .split(" ")
        .map((p) => p[0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : role === "admin"
    ? "AU"
    : "EM";

  // Close sidebar on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileNav) setMobileNav(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [mobileNav, setMobileNav]);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sidebar ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-300 lg:translate-x-0 ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="Main navigation"
      >
        <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-6">
          <div className="flex items-center gap-3 text-sm font-bold tracking-wide">
            <span className="grid size-8 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
              <Sparkles className="size-4" />
            </span>{" "}
            TASKFLOW
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground lg:hidden"
            onClick={() => setMobileNav(false)}
            aria-label="Close navigation"
          >
            <X />
          </Button>
        </div>

        <div className="px-4 py-6">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-sidebar-foreground/40">
            Workspace
          </p>
          <nav className="mt-3 space-y-1" aria-label="Sidebar navigation">
            {navItems.map(({ label, icon: Icon, to }) => (
              <Link
                key={label}
                to={to}
                className={`sidebar-nav-item flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${
                  active === label.toLowerCase()
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
                aria-current={active === label.toLowerCase() ? "page" : undefined}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {/* User info + logout */}
        <div className="mt-auto border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3 rounded-md bg-sidebar-accent/60 p-3">
            <span
              className="grid size-8 place-items-center rounded-full bg-brand-soft text-xs font-bold text-foreground"
              aria-hidden="true"
            >
              {userInitials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">
                {session?.name ?? (role === "admin" ? "Admin User" : "Team member")}
              </p>
              <p className="text-[11px] capitalize text-sidebar-foreground/45">{role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="mt-3 w-full justify-start text-sidebar-foreground/55 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={onLogout}
          >
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </aside>

      {/* Mobile overlay backdrop */}
      {mobileNav && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 lg:hidden animate-fade-in"
          role="presentation"
          onClick={() => setMobileNav(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Main content area ── */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur sm:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </Button>
          <div className="hidden text-xs font-medium text-muted-foreground sm:block">
            {role === "admin" ? "Operations overview" : "Personal workspace"}
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell className="size-4" />
            </Button>
            <span
              className="grid size-8 place-items-center rounded-full border border-border bg-surface-subtle text-xs font-bold text-primary"
              aria-label={`Logged in as ${session?.name ?? role}`}
            >
              {userInitials}
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SMALL COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between animate-rise-in">
      <div>
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
  tone,
}: {
  label: string;
  value: number;
  detail: string;
  icon: React.ReactNode;
  tone: "brand" | "neutral" | "warning" | "success";
}) {
  const tones = {
    brand: "bg-brand-soft text-primary",
    neutral: "bg-muted text-muted-foreground",
    warning: "bg-warning-soft text-accent-foreground",
    success: "bg-success-soft text-primary",
  };
  return (
    <div className="stat-card rounded-lg border border-border bg-card p-5 shadow-soft animate-rise-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
        </div>
        <span className={`grid size-10 place-items-center rounded-md ${tones[tone]}`} aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function MiniSummary({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-28 rounded-md border border-border bg-card px-4 py-3">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function TaskRow({ task }: { task: Task }) {
  return (
    <tr className="task-row">
      <td className="max-w-[260px] px-5 py-4">
        <p className="truncate font-medium text-foreground">{task.title}</p>
        {task.description && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{task.description}</p>
        )}
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span
            className="grid size-7 place-items-center rounded-full bg-brand-soft text-[10px] font-bold text-primary"
            aria-hidden="true"
          >
            {initials(task.assignedEmployee?.name ?? "?")}
          </span>
          <span className="whitespace-nowrap text-xs">{task.assignedEmployee?.name ?? "Unknown"}</span>
        </div>
      </td>
      <td className="px-4 py-4">
        <PriorityBadge priority={task.priority} />
      </td>
      <td className="px-4 py-4">
        <StatusBadge status={task.status} />
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">{formatDate(task.createdAt)}</td>
      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">{formatDate(task.updatedAt)}</td>
    </tr>
  );
}

function SkeletonRows({ cols, rows }: { cols: number; rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: cols }).map((_, colIndex) => (
            <td key={colIndex} className="px-4 py-4">
              <div
                className="skeleton h-4 rounded"
                style={{ width: colIndex === 0 ? "70%" : colIndex === cols - 1 ? "50%" : "60%" }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function EmployeeTaskCard({ task, index }: { task: Task; index: number }) {
  const { updateTaskStatus } = useTaskApp();
  const [updating, setUpdating] = useState(false);

  const change = async (status: string) => {
    const validStatus = statusOptions.find((opt) => opt === status);
    if (!validStatus) return;
    setUpdating(true);
    try {
      await updateTaskStatus(task.id, validStatus);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update task");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <article
      className={`task-card rounded-lg border border-border bg-card p-5 shadow-soft animate-rise-in animate-rise-in-delay-${Math.min(index + 1, 3)}`}
      aria-label={`Task: ${task.title}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2">
            <PriorityBadge priority={task.priority} />
            <span className="text-xs text-muted-foreground">Updated {formatDate(task.updatedAt)}</span>
          </div>
          <h2 className="text-lg font-semibold tracking-tight">{task.title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{task.description}</p>
        </div>
        <StatusBadge status={task.status} />
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock3 className="size-3.5" aria-hidden="true" />
          Created {formatDate(task.createdAt)}
        </div>
        <Select value={task.status} onValueChange={change} disabled={updating}>
          <SelectTrigger className="w-full sm:w-52" aria-label={`Update status for ${task.title}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </article>
  );
}

function AssignTaskModal({ onClose }: { onClose: () => void }) {
  const { employees, assignTask } = useTaskApp();
  const [values, setValues] = useState({
    title: "",
    description: "",
    assignedEmployee: "",
    priority: "Medium" as TaskPriority,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = taskSchema.safeParse(values);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setSaving(true);
    try {
      await assignTask(result.data);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not assign task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-0 sm:items-center sm:p-6"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel w-full max-w-xl rounded-t-lg border border-border bg-card p-6 shadow-2xl sm:rounded-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-dialog-title"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">NEW WORK</p>
            <h2 id="assign-dialog-title" className="mt-2 text-xl font-semibold tracking-tight">
              Assign a task
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Give someone a clear next step.</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close assign task dialog">
            <X />
          </Button>
        </div>

        <form className="space-y-4" onSubmit={submit} noValidate>
          <Field label="Task title" error={errors.title} htmlFor="task-title">
            <Input
              id="task-title"
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
              placeholder="e.g. Review Q3 customer insights"
              aria-invalid={Boolean(errors.title)}
            />
          </Field>

          <Field label="Description" error={errors.description} htmlFor="task-description">
            <Textarea
              id="task-description"
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
              placeholder="Add enough context for the assignee…"
              rows={4}
              aria-invalid={Boolean(errors.description)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Assign to" error={errors.assignedEmployee} htmlFor="task-employee">
              <Select
                value={values.assignedEmployee}
                onValueChange={(assignedEmployee) => setValues({ ...values, assignedEmployee })}
              >
                <SelectTrigger id="task-employee" aria-invalid={Boolean(errors.assignedEmployee)}>
                  <SelectValue placeholder="Choose an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Priority" error={errors.priority} htmlFor="task-priority">
              <Select
                value={values.priority}
                onValueChange={(priority) => setValues({ ...values, priority: priority as TaskPriority })}
              >
                <SelectTrigger id="task-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-5">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button disabled={saving}>
              {saving ? "Assigning…" : "Assign task"}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ATOMS
// ─────────────────────────────────────────────────────────────────────────────
function Field({
  label,
  error,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-foreground">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const styles = {
    High: "bg-danger-soft text-destructive",
    Medium: "bg-warning-soft text-accent-foreground",
    Low: "bg-success-soft text-primary",
  };
  return (
    <span
      className={`priority-badge inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

function StatusBadge({ status }: { status: TaskStatus }) {
  const styles = {
    "Completed": "bg-success-soft text-primary",
    "Pending / In Progress": "bg-warning-soft text-accent-foreground",
    "Not Started": "bg-muted text-muted-foreground",
  };
  const label = status === "Pending / In Progress" ? "In progress" : status;
  return (
    <span
      className={`status-badge inline-flex whitespace-nowrap items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status]}`}
    >
      {label}
    </span>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
      <Users className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
      <h2 className="mt-4 font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────
function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(date));
}