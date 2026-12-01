import { createFileRoute } from "@tanstack/react-router";
import { Welcome } from "@/components/live/welcome";
import { liveHead } from "@/lib/passalong/live-rules";
export const Route = createFileRoute("/_authenticated/welcome")({
  head: () => liveHead("How Passalong works"),
  component: () => <Welcome standalone />,
});
