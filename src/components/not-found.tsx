import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <div className="flex flex-col items-start gap-4 py-6">
      <p className="text-xs tracking-[0.16em] text-subtle uppercase">Missing page</p>
      <h1 className="font-serif text-3xl text-fg">This page is not here</h1>
      <p className="max-w-sm text-sm leading-relaxed text-muted">
        That address does not match a page in Wuxing.
      </p>
      <Link
        to="/"
        className="inline-flex min-h-12 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
      >
        Go to Today
      </Link>
    </div>
  );
}
