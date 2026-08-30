import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/task-ui";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — TaskFlow" },
      { name: "description", content: "Securely sign in to the TaskFlow workspace." },
      { property: "og:title", content: "Sign in — TaskFlow" },
      { property: "og:description", content: "Securely sign in to the TaskFlow workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});