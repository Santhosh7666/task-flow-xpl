import axios from "axios";

import type { Employee, Task, TaskPriority, TaskStatus, UserSession } from "./task-app";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

export async function loginRequest(email: string, password: string, role: "admin" | "employee") {
  const response = await api.post<{ data: UserSession }>("/auth/login", { email, password, role });
  return response.data.data;
}

export async function getEmployees(token: string) {
  const response = await api.get<{ data: Employee[] }>("/users/employees", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
}

export async function getTasks(
  token: string,
  params: { page?: number; limit?: number; search?: string; status?: string; priority?: string }
) {
  const response = await api.get<{
    data: { tasks: Task[]; currentPage: number; totalPages: number; totalTasks: number };
  }>("/tasks", {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
}

export async function getMyTasks(token: string) {
  const response = await api.get<{ data: Task[] }>("/tasks/my-tasks", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
}

export async function getTaskStats(token: string) {
  const response = await api.get<{
    data: { total: number; notStarted: number; inProgress: number; completed: number };
  }>("/tasks/stats", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
}

export async function createTask(
  token: string,
  payload: { title: string; description: string; assignedEmployee: string; priority: TaskPriority }
) {
  const response = await api.post<{ data: Task }>("/tasks", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
}

export async function updateTaskStatus(token: string, id: string, status: TaskStatus) {
  const response = await api.patch<{ data: Task }>(
    `/tasks/${encodeURIComponent(id)}/status`,
    { status },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data.data;
}