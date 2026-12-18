"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  Home,
  CalendarDays,
  MessageCircle,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  Zap,
  CalendarRange,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronsUpDown,
  Menu,
  X,
  LogOut,
  RotateCcw,
  ExternalLink,
  UserRound,
} from "lucide-react";
import { Brand, Avatar, Modal } from "./ui";
import { useLocalState, defaultProfile } from "@/lib/storage";
function ClerkLogout() {
  const { signOut } = useClerk();
  return (
    <button onClick={() => void signOut({ redirectUrl: "/login" })}>
      <LogOut size={16} />
      Sign out
    </button>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const [account, setAccount] = useState(false);
  const [info, setInfo] = useState("");
  const [profile] = useLocalState("profile", defaultProfile);
  const [reset, setReset] = useState(false);
  const nav = [
    {
      label: "OVERVIEW",
      items: [
        ["Home", Home, "/website"],
        ["Bookings", CalendarDays, "/bookings"],
        ["Messages", MessageCircle, ""],
        ["Analytics", ChartNoAxesCombined, ""],
      ],
    },
    {
      label: "MAIN",
      items: [
        ["Brands & Work", BriefcaseBusiness, ""],
        ["DM Automation", Zap, ""],
        ["Scheduling Posts", CalendarRange, ""],
      ],
    },
    {
      label: "MORE",
      items: [
        ["Wallet & Earnings", Wallet, ""],
        ["Learn & Earn", BookOpen, ""],
      ],
    },
  ] as const;
  return (
    <div className="app-shell">
      <header className="mobile-header">
        <Brand />
        <button
          aria-label="Open navigation"
          className="icon-button"
          onClick={() => setMobile(true)}
        >
          <Menu />
        </button>
      </header>
      {mobile && (
        <button
          aria-label="Close navigation overlay"
          className="sidebar-overlay"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "is-open" : ""}`}>
        <div className="sidebar-brand">
          <Link href="/bookings">
            <Brand />
          </Link>
          <button
            className="icon-button mobile-only"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X size={18} />
          </button>
        </div>
        <p className="nav-heading">YOUR WEBSITE</p>
        <Link className="website-link" href="/website">
          <Avatar
            name={`${profile.firstName} ${profile.lastName}`}
            size="small"
          />
          <span>creators.app/{profile.username}</span>
          <ChevronRight size={16} />
        </Link>
        <nav>
          {nav.map((group) => (
            <div className="nav-group" key={group.label}>
              <p className="nav-heading">{group.label}</p>
              {group.items.map(([name, Icon, href]) =>
                href ? (
                  <Link
                    key={name}
                    href={href}
                    onClick={() => setMobile(false)}
                    className={`nav-link ${path.startsWith(href) ? "active" : ""}`}
                    aria-current={path.startsWith(href) ? "page" : undefined}
                  >
                    <Icon size={17} />
                    <span>{name}</span>
                  </Link>
                ) : (
                  <button
                    key={name}
                    className="nav-link"
                    onClick={() => {
                      setMobile(false);
                      setInfo(name);
                    }}
                  >
                    <Icon size={17} />
                    <span>{name}</span>
                    {name === "Brands & Work" && <b className="nav-badge">3</b>}
                  </button>
                ),
              )}
            </div>
          ))}
        </nav>
        <div className="account-wrap">
          {account && (
            <div className="account-menu">
              <Link href="/onboarding">
                <UserRound size={16} />
                Edit profile
              </Link>
              <Link href="/website">
                <ExternalLink size={16} />
                Your website
              </Link>
              {!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (
                <button
                  onClick={() => {
                    setReset(true);
                    setAccount(false);
                  }}
                >
                  <RotateCcw size={16} />
                  Reset demo
                </button>
              )}
              {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
                <ClerkLogout />
              ) : (
                <button
                  onClick={() => {
                    localStorage.removeItem("creators:v1:session");
                    router.push("/login");
                  }}
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              )}
            </div>
          )}
          <button
            className="account-button"
            onClick={() => setAccount(!account)}
            aria-expanded={account}
          >
            <Avatar
              name={`${profile.firstName} ${profile.lastName}`}
              src={profile.avatar}
              size="small"
            />
            <span>
              <strong>
                {profile.firstName} {profile.lastName}
              </strong>
              <small>{profile.username}@gmail.com</small>
            </span>
            <ChevronsUpDown size={15} />
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
      {info && (
        <Modal title={info} onClose={() => setInfo("")}>
          <p className="muted">
            This assignment covers login, creator onboarding, bookings, and
            availability. {info} is shown in the design’s navigation, but its
            screens aren’t part of the supplied flow.
          </p>
          <button className="button primary full" onClick={() => setInfo("")}>
            Back to bookings
          </button>
        </Modal>
      )}
      {reset && (
        <Modal title="Reset the demo?" onClose={() => setReset(false)}>
          <p className="muted">
            This clears your demo profile, booking changes, and availability
            from this browser.
          </p>
          <div className="modal-actions">
            <button className="button" onClick={() => setReset(false)}>
              Keep my changes
            </button>
            <button
              className="button danger"
              onClick={() => {
                Object.keys(localStorage)
                  .filter((k) => k.startsWith("creators:v1:"))
                  .forEach((k) => localStorage.removeItem(k));
                window.location.href = "/login";
              }}
            >
              Reset demo
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
