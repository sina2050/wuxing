import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
  return (
    <article className="flex flex-col gap-6">
      <PageHeader
        kicker="Wuxing"
        title="Terms"
        lede="A quiet reader for five phases, four pillars, and one hundred and fifty poems."
      />
      <section className="flex flex-col gap-3 text-sm leading-relaxed text-muted">
        <p className="text-fg">For entertainment and educational purposes only.</p>
        <p>
          Wuxing is not medical advice, not psychological advice, not a building survey, and not a
          promise about health, money, work, or relationships. Body and Feng Shui pages describe a
          traditional model. They do not diagnose, treat, or replace a clinician, an architect, or
          your own judgement.
        </p>
        <p>
          Charts and people you save remain on your device. You are responsible for what you enter
          about other people.
        </p>
        <p>
          The Android app shows a banner through Google AdMob (Google Mobile Ads SDK) in the reserved
          space above the tab bar. In the European Economic Area and the United Kingdom, Google’s
          consent form is shown before ads that need consent, and that choice can be changed in the
          app. See the Privacy page for what stays on your device, what Google may collect, and how
          to reset the advertising ID. Wuxing is for adults (18+).
        </p>
        <p>
          Colophon. English translations and explanations are by the app author. Original Chinese
          texts are public domain. The app does not claim copyright in those originals.
        </p>
      </section>
    </article>
  );
}
