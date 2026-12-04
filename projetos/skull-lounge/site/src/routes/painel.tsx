import { createFileRoute, redirect } from "@tanstack/react-router";

// Atalho fácil de lembrar: skullingresso.vercel.app/painel
export const Route = createFileRoute("/painel")({
  beforeLoad: () => {
    throw redirect({ to: "/admin" });
  },
});
