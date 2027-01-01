import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearToken } from "../lib/auth";

interface Props {
  title: string;
  subtitle?: string;
  activeKind?: "kitchen" | "wardrobe";
  onSelectKind?: (kind: "kitchen" | "wardrobe") => void;
  children: ReactNode;
}

const KIND_ITEMS: { kind: "kitchen" | "wardrobe"; label: string; icon: string }[] = [
  { kind: "kitchen", label: "Kitchen Pricing", icon: "◧" },
  { kind: "wardrobe", label: "Wardrobe Pricing", icon: "▥" },
];

// Overridable via VITE_SITE_URL (same pattern as lib/api.ts's VITE_API_URL),
// but defaults to the real production domain outside dev mode instead of
// hardcoding localhost — this link was sending production admins to their
// own machine's localhost:3000 because the fallback never branched on env.
const SITE_URL =
  import.meta.env.VITE_SITE_URL ?? (import.meta.env.DEV ? "http://localhost:3000" : "https://ishaankitchen.com");

export default function AdminLayout({
  title,
  subtitle,
  activeKind,
  onSelectKind,
  children,
}: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const onPricingPage = location.pathname === "/";

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Sidebar */}
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-stone/40 bg-bg-warm">
        <div className="border-b border-stone/40 px-6 py-7">
          <p className="font-serif text-xl italic leading-none text-ink">Ishaan</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-medium tracking-[0.25em] text-stone-text">
            <span className="h-[3px] w-[3px] rounded-full bg-accent/70" />
            ADMIN
          </p>
        </div>

        <nav className="flex-1 px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-text/70">
            Calculators
          </p>
          <div className="flex flex-col gap-1">
            {KIND_ITEMS.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => {
                  navigate("/");
                  onSelectKind?.(item.kind);
                }}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  onPricingPage && activeKind === item.kind
                    ? "bg-ink text-cream"
                    : "text-ink/70 hover:bg-beige/60"
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-6 px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-text/70">
            Site
          </p>
          <div className="flex flex-col gap-1">
            <Link
              to="/settings"
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                location.pathname === "/settings"
                  ? "bg-ink text-cream"
                  : "text-ink/70 hover:bg-beige/60"
              }`}
            >
              <span className="text-base leading-none">⚙</span>
              Site Settings
            </Link>
            <Link
              to="/leads"
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                location.pathname === "/leads"
                  ? "bg-ink text-cream"
                  : "text-ink/70 hover:bg-beige/60"
              }`}
            >
              <span className="text-base leading-none">☎</span>
              Leads
            </Link>
            <Link
              to="/gallery"
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                location.pathname === "/gallery"
                  ? "bg-ink text-cream"
                  : "text-ink/70 hover:bg-beige/60"
              }`}
            >
              <span className="text-base leading-none">▧</span>
              Gallery
            </Link>
            <Link
              to="/fixtures"
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                location.pathname === "/fixtures"
                  ? "bg-ink text-cream"
                  : "text-ink/70 hover:bg-beige/60"
              }`}
            >
              <span className="text-base leading-none">⚒</span>
              Fixtures
            </Link>
          </div>
        </nav>

        <div className="border-t border-stone/40 p-3">
          <a
            href={SITE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-beige/60"
          >
            <span className="text-base leading-none">↗</span>
            View live site
          </a>
          <button
            type="button"
            onClick={() => {
              clearToken();
              window.location.href = "/admin/login";
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink/70 hover:bg-beige/60"
          >
            <span className="text-base leading-none">⏻</span>
            Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="border-b border-stone/40 bg-cream px-8 py-6">
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.3em] text-stone-text">
            {subtitle}
          </p>
          <h1 className="font-serif text-2xl font-light leading-tight text-ink md:text-3xl">
            {title}
          </h1>
        </header>

        <main className="flex-1 px-8 py-8">{children}</main>
      </div>
    </div>
  );
}
