/**
 * NaviLag — Site footer
 *
 * Small print for content pages. Not rendered on the map, which is a
 * full-height app surface with no scroll to reach a footer.
 */

import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border-subtle px-6 py-6 md:px-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="transition-colors hover:text-text-primary">
          NaviLag
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            className="transition-colors hover:text-text-primary"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="transition-colors hover:text-text-primary"
          >
            Terms
          </Link>
          <span className="tabular">Built by a UNILAG student</span>
        </div>
      </div>
    </footer>
  );
}
