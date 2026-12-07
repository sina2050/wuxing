import { createFileRoute } from "@tanstack/react-router";
import { PoemReading } from "@/components/poem-reading";
import { PageHeader } from "@/components/page-header";
import { poemById } from "@/lib/poems";

export const Route = createFileRoute("/poems/$poemId")({
  component: PoemPage,
});

function PoemPage() {
  const { poemId } = Route.useParams();
  const poem = poemById(poemId);

  if (!poem) {
    return (
      <article>
        <PageHeader kicker="Poems" title="Poem not in the book" />
      </article>
    );
  }

  return <PoemReading poem={poem} />;
}