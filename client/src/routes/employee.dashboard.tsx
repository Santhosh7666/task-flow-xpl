import { createFileRoute } from "@tanstack/react-router";
import { EmployeeDashboard } from "@/components/task-ui";

export const Route = createFileRoute("/employee/dashboard")({
  head: () => ({
    meta: [
      { title: "My tasks — TaskFlow" },
      { name: "description", content: "Review assigned work and update task progress." },
      { property: "og:title", content: "My tasks — TaskFlow" },
      { property: "og:description", content: "Review assigned work and update task progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmployeeDashboard,
});