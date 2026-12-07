import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/days")({
  component: DaysLayout,
});

function DaysLayout() {
  return <Outlet />;
}
