/**
 * NaviLag — Terms of Service
 *
 * Required by Google's OAuth consent screen. Also sets expectations
 * honestly: this is a student project, the map data is approximate,
 * and past papers are hosted on a takedown-on-request basis.
 */

import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Terms of Service · NaviLag",
  description: "The rules and the honest limitations of using NaviLag.",
};

const LAST_UPDATED = "23 July 2026";
const CONTACT_EMAIL = "adegbitemustapha247@gmail.com";

export default function TermsPage() {
  return (
    <main className="relative min-h-dvh">
      <SiteHeader />

      <article className="mx-auto max-w-2xl px-6 pb-20 pt-6 md:px-10">
        <div className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span className="font-display text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            Legal
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.02em] text-text-primary md:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-text-muted tabular">
          Last updated {LAST_UPDATED}
        </p>

        <p className="mt-6 text-sm leading-relaxed text-text-secondary">
          By using NaviLag you&apos;re agreeing to what&apos;s below. It
          isn&apos;t long, and it&apos;s worth reading the bits about accuracy —
          they&apos;re the ones that actually affect you.
        </p>

        <Section title="Not the university">
          <p>
            <strong>
              NaviLag is not affiliated with, endorsed by, or operated by the
              University of Lagos.
            </strong>{" "}
            It&apos;s an independent project built by a student. Nothing here is
            official university communication. For anything that matters
            academically, check with your department.
          </p>
        </Section>

        <Section title="What NaviLag is">
          <p>
            A free tool with three parts: a campus map with walking directions,
            a library of past exam papers, and a personal timetable. That&apos;s
            it.
          </p>
        </Section>

        <Section title="Accuracy — read this one">
          <SubHeading>The map</SubHeading>
          <p>
            Coordinates are approximate, sourced from open data rather than
            surveyed on the ground. Buildings may be off by tens of metres, and
            walking routes are estimates that don&apos;t know about closed
            gates, construction, or which paths are actually walkable at night.{" "}
            <strong>Don&apos;t rely on NaviLag in an emergency.</strong>
          </p>

          <SubHeading>Past papers</SubHeading>
          <p>
            Papers are provided as reference material. We can&apos;t guarantee
            any given paper is complete, correctly labelled, or representative
            of what you&apos;ll actually be examined on. Course content changes.
            Study accordingly.
          </p>

          <SubHeading>Timetables</SubHeading>
          <p>
            Your timetable contains exactly what you typed. NaviLag has no
            connection to official university scheduling and won&apos;t know
            when a venue or time changes. Calendar reminders depend on your own
            device and calendar app. Missing a class is on you, not us.
          </p>
        </Section>

        <Section title="Your account">
          <p>
            Use a real email so you can recover access. Keep your password to
            yourself. You&apos;re responsible for what happens under your
            account. Tell us if you think someone else is using it.
          </p>
        </Section>

        <Section title="Fair use">
          <p>Don&apos;t:</p>
          <ul>
            <li>Upload anything illegal, harmful, or not yours to share</li>
            <li>
              Scrape, bulk-download, or hammer the service with automated
              requests
            </li>
            <li>Try to access other students&apos; data</li>
            <li>Resell or commercially redistribute material from here</li>
            <li>Impersonate the university or anyone else</li>
          </ul>
          <p>
            We can suspend accounts that do these things, without much ceremony.
          </p>
        </Section>

        <Section title="Copyright and takedowns">
          <p>
            Past examination papers may be the intellectual property of the
            University of Lagos or the individual departments and lecturers who
            set them. They&apos;re hosted here for students&apos; personal
            study, in the same spirit as papers that circulate in course groups.
          </p>
          <p>
            <strong>
              If you hold rights to any material on NaviLag and want it removed,
              email{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-accent underline-offset-4 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>{" "}
              and we&apos;ll take it down promptly.
            </strong>{" "}
            No argument, no process to navigate.
          </p>
          <p>
            The NaviLag name, design, and code belong to its author. Map data
            comes from OpenStreetMap contributors under the Open Database
            Licence.
          </p>
        </Section>

        <Section title="Anything you upload">
          <p>
            If you contribute material, you confirm you have the right to share
            it, and you give us permission to host and display it on NaviLag.
            You keep whatever rights you had. We can decline or remove
            submissions at our discretion.
          </p>
        </Section>

        <Section title="Free, and provided as-is">
          <p>
            NaviLag costs nothing and comes with no warranty. It may be slow, go
            down, lose data, or be discontinued. To the extent the law allows,
            we&apos;re not liable for losses arising from using it — including
            missed classes, missed exams, or getting lost.
          </p>
          <p>
            If a paid tier ever exists, it&apos;ll come with its own terms and
            we&apos;ll be clear about what changes.
          </p>
        </Section>

        <Section title="Ending things">
          <p>
            Stop using NaviLag whenever you like; email us to have your account
            deleted. We may suspend accounts that breach these terms, and we may
            shut the service down — with notice if circumstances allow.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            These terms may change. The date at the top tells you when they last
            did. Continuing to use NaviLag after a change means you accept it.
          </p>
        </Section>

        <Section title="Governing law">
          <p>
            These terms are governed by the laws of the Federal Republic of
            Nigeria.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-accent underline-offset-4 hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>

        <div className="mt-12 border-t border-border-subtle pt-6">
          <Link
            href="/privacy"
            className="text-xs text-text-muted underline-offset-4 transition-colors hover:text-text-secondary hover:underline"
          >
            ← Privacy Policy
          </Link>
        </div>
      </article>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-lg font-semibold tracking-tight text-text-primary">
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-text-secondary [&_li]:ml-4 [&_li]:list-disc [&_strong]:font-medium [&_strong]:text-text-primary [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
        {children}
      </div>
    </section>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-2 font-display text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted">
      {children}
    </h3>
  );
}
