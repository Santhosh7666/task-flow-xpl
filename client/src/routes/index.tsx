import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/task-ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TaskFlow — Team task management" },
      { name: "description", content: "Sign in to the TaskFlow operations workspace." },
      { property: "og:title", content: "TaskFlow — Team task management" },
      { property: "og:description", content: "Sign in to the TaskFlow operations workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});