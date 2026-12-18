"use client";
import { useState, useCallback, useEffect, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import {
  Monitor,
  Smartphone,
  ImageIcon,
  Link2,
  CreditCard,
  ArrowUpRight,
  Check,
  ChevronDown,
} from "lucide-react";
import { useLocalState, defaultProfile } from "@/lib/storage";
import { Toast, Avatar, Modal } from "./ui";
export default function Website() {
  const router = useRouter();
  const [profile, setProfile, profileReady] = useLocalState(
    "profile",
    defaultProfile,
  );
  const [device, setDevice] = useState("desktop");
  const [color, setColor] = useState("#5231fa");
  const [font, setFont] = useState("Geist");
  const [toast, setToast] = useState("");
  const [action, setAction] = useState("");
  const dismiss = useCallback(() => setToast(""), []);
  const colors = [
    ["Purple", "#5231fa"],
    ["Charcoal", "#111111"],
    ["Orange", "#f25b2a"],
    ["Red", "#dc3d32"],
  ];
  const fontFamily = `'${font}', Arial, sans-serif`;
  useEffect(() => {
    if (profileReady) {
      setColor(profile.color || "#5231fa");
      setFont(profile.font || "Geist");
    }
  }, [profileReady]);
  return (
    <main className="website-page">
      <header className="website-heading">
        <h1>Here’s your website</h1>
        <p>
          Preview and customize the look — you can always change this later.
        </p>
      </header>
      <div className="website-customizer">
        <section className="browser-preview">
          <div className="browser-toolbar">
            <span className="browser-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="browser-url">creators.app/{profile.username}</span>
            <div className="device-switch">
              <button
                className={device === "desktop" ? "selected" : ""}
                aria-label="Desktop preview"
                onClick={() => setDevice("desktop")}
              >
                <Monitor size={14} />
              </button>
              <button
                className={device === "mobile" ? "selected" : ""}
                aria-label="Mobile preview"
                onClick={() => setDevice("mobile")}
              >
                <Smartphone size={14} />
              </button>
            </div>
          </div>
          <div
            className={`site-preview ${device === "mobile" ? "preview-mobile" : ""}`}
            style={{ "--accent": color, fontFamily } as CSSProperties}
          >
            <div className="site-nav">
              <span>
                Home <b>Exclusive</b>
              </span>
              <span>
                <button onClick={() => setAction("Log in")}>Log in</button>
                <button
                  className="site-btn"
                  onClick={() => setAction("Join the community")}
                >
                  Join
                </button>
              </span>
            </div>
            <div className="site-grid">
              <aside className="creator-profile">
                <img
                  className="creator-cover"
                  src="/yoga.jpg"
                  alt="Yoga practice in a peaceful outdoor setting"
                />
                <div className="creator-bio">
                  <Avatar
                    name={`${profile.firstName} ${profile.lastName}`}
                    src={profile.avatar || "/avatar.jpg"}
                  />
                  <strong>
                    {profile.firstName === "Karina"
                      ? "Maya Chen"
                      : `${profile.firstName} ${profile.lastName}`}{" "}
                    <span className="verified">
                      <Check size={10} />
                    </span>
                  </strong>
                  <p>
                    Yoga teacher & wellness coach · Your daily dose of mindful
                    living, one breath at a time.
                  </p>
                  <div>
                    <button
                      className="site-btn"
                      onClick={() => setAction("Send an enquiry")}
                    >
                      Send Enquiry
                    </button>
                    <button
                      className="site-secondary"
                      onClick={() => router.push("/bookings")}
                    >
                      Connect <ChevronDown size={10} />
                    </button>
                  </div>
                </div>
                <div className="highlights">
                  <strong>Highlights</strong>
                  <div>
                    {["Yoga", "Wellness", "Mindful", "Life", "Travel"].map(
                      (t) => (
                        <span key={t}>
                          <i />
                          {t}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </aside>
              <div className="creator-feed">
                <div className="feed-filters">
                  <span>All</span>
                  <span>Members Only</span>
                  <span>Public</span>
                </div>
                <strong>Recent</strong>
                <small>Pinned · 5 ago</small>
                <div className="post-images">
                  <span>
                    <ImageIcon size={16} />
                  </span>
                  <span>
                    <ImageIcon size={12} />
                  </span>
                  <span>+3</span>
                </div>
                <strong className="post-caption">
                  Sunday market haul + what’s in my studio bag this week
                </strong>
                <small>5h ago</small>
                <p>
                  Three things I wish someone told me when I started my journey:
                  progress is personal, rest is productive, and you don’t need
                  to have it all figured out.
                </p>
                <small>6h ago</small>
                <div className="post-images second">
                  <span>
                    <ImageIcon size={16} />
                  </span>
                  <span>
                    <ImageIcon size={12} />
                  </span>
                  <span>
                    <ImageIcon size={12} />
                  </span>
                </div>
                <strong className="post-caption">Studio shoot</strong>
                <small>11h ago</small>
              </div>
              <aside className="creator-offers">
                <div className="live-offer">
                  <small>◉ UPCOMING EVENT</small>
                  <strong>
                    Live Q&A: Building a<br />
                    Slow Morning Routine
                  </strong>
                  <span>Free livestream</span>
                  <button onClick={() => setAction("Live Q&A")}>
                    Set reminder
                  </button>
                </div>
                <strong>
                  Subscriptions <small>View all ›</small>
                </strong>
                {[
                  ["Community", "199"],
                  ["Inner Circle", "599"],
                ].map(([t, p]) => (
                  <div className="subscription-card" key={t}>
                    <strong>{t}</strong>
                    <b>
                      ₹{p}
                      <small> /mo</small>
                    </b>
                    <small>Community posts & live sessions</small>
                    <button
                      className="site-btn"
                      onClick={() => setAction(t + " subscription")}
                    >
                      Subscribe
                    </button>
                  </div>
                ))}
              </aside>
            </div>
          </div>
        </section>
        <aside className="customize-controls">
          <section className="panel">
            <h2>Make it yours</h2>
            <p className="muted">
              Pick a look for your site. You can change this anytime.
            </p>
            <label>Color</label>
            <div className="color-options">
              {colors.map(([label, value]) => (
                <button
                  aria-label={`${label} theme`}
                  aria-pressed={color === value}
                  key={value}
                  onClick={() => setColor(value)}
                >
                  <span
                    style={{ background: value }}
                    className={color === value ? "selected" : ""}
                  />
                  <small>{label}</small>
                </button>
              ))}
            </div>
            <label>Font</label>
            <div className="font-options">
              {["Geist", "Figtree", "DM Sans", "Urbanist"].map((f) => (
                <button
                  key={f}
                  aria-pressed={font === f}
                  className={font === f ? "selected" : ""}
                  onClick={() => setFont(f)}
                >
                  <span>Aa</span>
                  {f}
                </button>
              ))}
            </div>
          </section>
          <section className="panel website-benefits">
            <p>
              <ImageIcon size={17} />
              Post exclusive content for your subscribers
            </p>
            <p>
              <CreditCard size={17} />
              Sell memberships & one-off unlocks
            </p>
            <p>
              <Link2 size={17} />
              Replace every other bio link with this one
            </p>
          </section>
        </aside>
      </div>
      <div className="website-actions">
        <button
          className="button purple"
          onClick={() => {
            setProfile({ ...profile, color, font });
            setToast("Your website appearance has been saved.");
          }}
        >
          Complete Building the Website
        </button>
        <button
          className="button"
          onClick={() => {
            setProfile({ ...profile, color, font });
            router.push("/bookings");
          }}
        >
          Skip to Dashboard
        </button>
        <button
          className="text-button"
          onClick={() => router.push("/bookings")}
        >
          Manage bookings <ArrowUpRight size={15} />
        </button>
      </div>
      {toast && <Toast message={toast} onClose={dismiss} />}{" "}
      {action && (
        <Modal title={action} onClose={() => setAction("")}>
          <p className="muted">
            This is your website preview. Membership purchases, public
            enquiries, and live events are outside this frontend assignment.
          </p>
          <button className="button primary full" onClick={() => setAction("")}>
            Back to preview
          </button>
        </Modal>
      )}
    </main>
  );
}
