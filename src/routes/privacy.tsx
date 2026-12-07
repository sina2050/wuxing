import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

function PrivacyPage() {
  return (
    <article className="flex flex-col gap-6">
      <PageHeader
        kicker="Wuxing"
        title="Privacy"
        lede="Names, birth dates, and places stay on your device. Wuxing never sends them anywhere."
      />
      <section className="flex flex-col gap-3 text-sm leading-relaxed text-muted">
        <p>
          Charts, names, birth dates, places, cities, and poem progress are stored only locally on
          your device — in local storage in your browser, or in the app on your phone. Wuxing does
          not send these personal entries anywhere. There is no account and no server database for
          people. The app does not sell or share what you type.
        </p>
        <p>
          To delete that data, clear the app’s data in Android settings, clear site data in your
          browser, or uninstall the app.
        </p>
        <p>
          The Android app uses Google AdMob (Google Mobile Ads SDK) to show a banner. Google may
          collect and share approximate location (from your IP address), app interactions,
          diagnostics, and device identifiers such as the advertising ID, for advertising,
          analytics, and fraud prevention. That information is handled by Google, not stored by
          Wuxing. See{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            className="text-fg underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            How Google uses information from sites or apps that use its services
          </a>
          .
        </p>
        <p>
          If you are in the European Economic Area or the United Kingdom, the Android app asks for
          consent through Google’s consent form before ads that need consent are shown. You can
          change that choice later in the app. You can also reset or opt out of the advertising ID
          in Android settings.
        </p>
        <p>Wuxing is for adults (18+).</p>
        <p>
          Questions:{" "}
          <a href="mailto:sina2050@gmail.com" className="text-fg underline underline-offset-2">
            sina2050@gmail.com
          </a>
          .
        </p>
        <p>For entertainment and educational purposes only.</p>
      </section>
    </article>
  );
}
