/**
 * NaviLag — Privacy Policy
 *
 * Required by Google's OAuth consent screen, and generally the right
 * thing to publish for a service holding student accounts.
 *
 * Written to describe what NaviLag actually does rather than to cover
 * every hypothetical. If the product changes, this page changes with it.
 */

import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy Policy · NaviLag",
  description: "What NaviLag collects, why, and what you can do about it.",
};

const LAST_UPDATED = "3 December 2026";
const CONTACT_EMAIL = "adegbitemustapha247@gmail.com";

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-text-muted tabular">
          Last updated {LAST_UPDATED}
        </p>

        <p className="mt-6 text-sm leading-relaxed text-text-secondary">
          NaviLag is a student-built platform for University of Lagos students.
          This page explains what we collect, why we collect it, and how to get
          rid of it. Plain language, no lawyer-speak.
        </p>

        <Section title="The short version">
          <p>
            We collect the minimum needed to run the service: your email, and
            whatever you choose to save — favourite locations, your faculty,
            your timetable. We don&apos;t sell it, we don&apos;t run ads, and we
            don&apos;t share it with anyone except the services that keep
            NaviLag online. Ask us to delete your account and we will.
          </p>
        </Section>

        <Section title="What we collect">
          <SubHeading>When you create an account</SubHeading>
          <p>
            Your email address, and a securely hashed password if you sign up
            that way. If you use Google sign-in, we receive your email address,
            name, and profile picture from Google. We ask Google for nothing
            beyond that — in particular we do not request access to your Google
            Calendar, Drive, or contacts.
          </p>

          <SubHeading>When you use the app</SubHeading>
          <ul>
            <li>
              <strong>Faculty</strong> — if you set one, so the freshers page
              and course listings can be relevant to you.
            </li>
            <li>
              <strong>Saved locations</strong> — which campus places you&apos;ve
              favourited.
            </li>
            <li>
              <strong>Timetable entries</strong> — the courses, days, times,
              venues, and notes you enter yourself.
            </li>
            <li>
              <strong>Past-paper views</strong> — which papers you open and
              when. This tells us which courses students actually need, so we
              know what to source next.
            </li>
          </ul>

          <SubHeading>Your location</SubHeading>
          <p>
            The map can use your device&apos;s location to show where you are
            and give walking directions. Your browser asks permission first, and
            you can refuse — the map still works. Your location is used in the
            browser and to request a walking route; we never store it. The one
            exception is when you tap <strong>Pin off?</strong> on a place: that
            sends your current position (and its GPS accuracy) so we can correct
            the pin. It isn&apos;t linked to your name.
          </p>

          <SubHeading>Campus Explorer</SubHeading>
          <p>
            Places you check in at, your streak and your badges are stored only
            on your device. Clearing your browser data resets them.
          </p>

          <SubHeading>Feedback chat</SubHeading>
          <p>
            The Feedback button opens a chat assistant run on SAIM, a service
            built by NaviLag&apos;s developer. What you type, and the page you
            were on, is saved so we can read it and fix things, and is processed
            by Google&apos;s Gemini AI to write replies. Don&apos;t share
            passwords or anything private in it.
          </p>

          <SubHeading>What we don&apos;t collect</SubHeading>
          <p>
            No advertising identifiers, no tracking pixels, no third-party
            analytics that follow you around the web, no access to your
            contacts, photos, or files.
          </p>
        </Section>

        <Section title="Who else touches your data">
          <p>
            NaviLag runs on services that necessarily process some of your data
            on our behalf:
          </p>
          <ul>
            <li>
              <strong>Supabase</strong> — database, file storage, and
              authentication. Your account and saved data live here.
            </li>
            <li>
              <strong>Vercel</strong> — hosting. Standard server logs including
              IP addresses.
            </li>
            <li>
              <strong>Google</strong> — only if you choose Google sign-in.
            </li>
            <li>
              <strong>OpenStreetMap and OSRM</strong> — map imagery and walking
              directions. Loading the map sends your IP address to them, as it
              would with any online map.
            </li>
          </ul>
          <p>
            We don&apos;t sell your data, and we don&apos;t share it with anyone
            beyond the above.
          </p>
        </Section>

        <Section title="Calendar subscription links">
          <p>
            If you subscribe to your timetable from a calendar app, we generate
            a private link containing a random token. Anyone who has that link
            can read your timetable without signing in — that&apos;s how
            calendar subscriptions work everywhere. Keep it to yourself, and if
            it ever leaks, use &ldquo;Generate a new link&rdquo; on the
            timetable page to invalidate the old one immediately.
          </p>
        </Section>

        <Section title="How long we keep things">
          <p>
            Your data stays while your account exists. Delete your account and
            we remove your profile, favourites, timetable, and view history.
            Server logs held by Vercel and Supabase roll off on their own
            schedules, which we don&apos;t control.
          </p>
        </Section>

        <Section title="Your choices">
          <ul>
            <li>
              <strong>See your data</strong> — most of it is visible in the app.
              Email us for anything else.
            </li>
            <li>
              <strong>Fix it</strong> — edit your faculty, favourites, and
              timetable directly.
            </li>
            <li>
              <strong>Delete it</strong> — email us and we&apos;ll remove your
              account.
            </li>
            <li>
              <strong>Location</strong> — revoke permission in your browser
              settings whenever you like.
            </li>
          </ul>
        </Section>

        <Section title="Students under 18">
          <p>
            NaviLag is for university students. If you&apos;re under 18 and have
            an account, that&apos;s fine, but please don&apos;t enter anything
            you wouldn&apos;t want stored. Parents or guardians can email us to
            have an account removed.
          </p>
        </Section>

        <Section title="Security, honestly">
          <p>
            Passwords are hashed by Supabase, connections are encrypted, and
            database access rules mean one student can&apos;t read
            another&apos;s data. That said, NaviLag is a student project without
            a security team. We take it seriously, but we can&apos;t promise
            what a company with a dedicated staff could. Don&apos;t store
            anything sensitive here.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            If this policy changes materially, we&apos;ll update the date at the
            top and, where it matters, say so in the app.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Questions, deletion requests, or anything else:{" "}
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
            href="/terms"
            className="text-xs text-text-muted underline-offset-4 transition-colors hover:text-text-secondary hover:underline"
          >
            Terms of Service →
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
