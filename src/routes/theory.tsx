import { createFileRoute } from "@tanstack/react-router";
import { TheoryHome } from "@/components/theory-home";

export const Route = createFileRoute("/theory")({ component: TheoryHome });
