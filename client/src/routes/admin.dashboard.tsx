import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/task-ui";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — TaskFlow" },
      { name: "description", content: "Monitor team work and assign tasks from TaskFlow." },
      { property: "og:title", content: "Admin dashboard — TaskFlow" },
      { property: "og:description", content: "Monitor team work and assign tasks from TaskFlow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminDashboard,
});