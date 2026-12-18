"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  X,
  Globe,
  Shield,
  Copy,
  ArrowUpRight,
  LoaderCircle,
  Check,
  Video,
  Phone,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Modal, Toast } from "./ui";
import {
  defaultAvailability,
  validateSlots,
  formatTime,
  type Availability,
  type Slot,
} from "@/lib/model";
import {
  readLocal,
  writeLocal,
  useLocalState,
  defaultProfile,
} from "@/lib/storage";
export default function AvailabilityPage() {
  const router = useRouter();
  const [profile] = useLocalState("profile", defaultProfile);
  const [data, setData] = useState<Availability>(defaultAvailability);
  const [saved, setSaved] = useState(JSON.stringify(defaultAvailability));
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("availability");
  const [toast, setToast] = useState("");
  const dismiss = useCallback(() => setToast(""), []);
  const [error, setError] = useState("");
  const [copyDay, setCopyDay] = useState<number | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [blocked, setBlocked] = useState(false);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [reason, setReason] = useState("");
  const [blockError, setBlockError] = useState("");
  const [leave, setLeave] = useState<string | null>(null);
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const dirty = JSON.stringify(data) !== saved;
  useEffect(() => {
    const d = readLocal("availability", defaultAvailability);
    setData(d);
    setSaved(JSON.stringify(d));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const a = (e.target as HTMLElement).closest("a");
      if (
        a &&
        a.origin === location.origin &&
        a.pathname !== location.pathname
      ) {
        e.preventDefault();
        setLeave(a.pathname + a.search);
      }
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, [dirty]);
  function update<K extends keyof Availability>(
    key: K,
    value: Availability[K],
  ) {
    setData((d) => ({ ...d, [key]: value }));
    setError("");
  }
  function updateDay(
    index: number,
    change: Partial<Availability["days"][number]>,
  ) {
    update(
      "days",
      data.days.map((d, i) => (i === index ? { ...d, ...change } : d)),
    );
  }
  function slot(index: number, si: number, key: keyof Slot, value: string) {
    updateDay(index, {
      slots: data.days[index].slots.map((s, i) =>
        i === si ? { ...s, [key]: value } : s,
      ),
    });
  }
  async function save() {
    const err = validateSlots(data.days);
    if (err) {
      setError(err);
      return false;
    }
    if (data.videoPrice < 1 || data.voicePrice < 1) {
      setError("Call prices must be greater than zero.");
      return false;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 400));
    if (!writeLocal("availability", data)) {
      setError("Could not save. Please check your browser storage.");
      setBusy(false);
      return false;
    }
    setSaved(JSON.stringify(data));
    setBusy(false);
    setToast("Changes saved. Your availability is up to date.");
    return true;
  }
  function navigate(target: string) {
    if (dirty) setLeave(target);
    else if (target.startsWith("/")) router.push(target);
    else setTab(target);
  }
  function continueTo(target: string) {
    if (target.startsWith("/")) router.push(target);
    else setTab(target);
    setLeave(null);
  }
  function addBlock() {
    if (!dateStart || !dateEnd)
      return setBlockError("Select a start and end date.");
    if (dateEnd < dateStart)
      return setBlockError("End date must be on or after the start date.");
    if (data.blocked.some((b) => dateStart <= b.end && dateEnd >= b.start))
      return setBlockError(
        "These dates overlap an existing unavailable period.",
      );
    update("blocked", [
      ...data.blocked,
      {
        id: crypto.randomUUID(),
        start: dateStart,
        end: dateEnd,
        reason: reason.trim() || "Unavailable",
      },
    ]);
    setBlocked(false);
  }
  function pickDate(day: number) {
    const s = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (!dateStart || dateEnd) {
      setDateStart(s);
      setDateEnd("");
    } else if (s < dateStart) {
      setDateStart(s);
      setDateEnd(dateStart);
    } else setDateEnd(s);
  }
  async function copyBookingLink() {
    try {
      const p = readLocal("profile", { username: "aanya" });
      await navigator.clipboard.writeText(
        `${location.origin}/website?preview=${encodeURIComponent(p.username)}`,
      );
      setToast("Booking page link copied.");
    } catch {
      setToast("Could not copy. Please copy the URL from your browser.");
    }
  }
  return (
    <>
      <button className="back-link" onClick={() => navigate("/bookings")}>
        <ArrowLeft size={14} />
        Bookings
      </button>
      <div className="page-heading availability-heading">
        <div>
          <h1>{tab === "availability" ? "Availability" : "Call pricing"}</h1>
          <p>Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="heading-actions">
          <div className="timezone-select">
            <Globe size={14} />
            <select
              aria-label="Timezone"
              value={data.timezone}
              onChange={(e) => update("timezone", e.target.value)}
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="America/New_York">America/New_York (ET)</option>
              <option value="America/Los_Angeles">
                America/Los_Angeles (PT)
              </option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <button
            className="button primary"
            onClick={() => void save()}
            disabled={!dirty || busy || !ready}
          >
            {busy ? <LoaderCircle className="spin" size={15} /> : null}
            {busy ? "Saving…" : "Save availability"}
          </button>
        </div>
      </div>
      <div
        className="availability-tabs"
        role="tablist"
        aria-label="Availability and pricing"
      >
        <button
          role="tab"
          aria-selected={tab === "availability"}
          onClick={() => navigate("availability")}
        >
          Availability
        </button>
        <button
          role="tab"
          aria-selected={tab === "pricing"}
          onClick={() => navigate("pricing")}
        >
          Pricing
        </button>
      </div>
      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}
      {tab === "availability" ? (
        <div className="availability-columns">
          <section className="panel weekly-panel">
            <h2>Weekly hours</h2>
            <p className="muted panel-description">
              Set when you’re free. Fans and brands book from these hours — you
              approve every request. Brand calls follow your AI agent’s hours
              while it’s on.
            </p>
            <div className="weekly-days">
              {data.days.map((d, di) => (
                <div
                  className={`day-row ${!d.enabled ? "day-disabled" : ""}`}
                  key={d.name}
                >
                  <label className="day-label">
                    <input
                      type="checkbox"
                      checked={d.enabled}
                      onChange={(e) =>
                        updateDay(di, {
                          enabled: e.target.checked,
                          slots:
                            e.target.checked && !d.slots.length
                              ? [{ start: "10:00", end: "18:00" }]
                              : d.slots,
                        })
                      }
                    />
                    {d.name}
                  </label>
                  <div className="day-slots">
                    {d.enabled ? (
                      <>
                        {d.slots.map((s, si) => (
                          <div className="time-slot" key={si}>
                            <input
                              type="time"
                              aria-label={`${d.name} slot ${si + 1} start`}
                              value={s.start}
                              onChange={(e) =>
                                slot(di, si, "start", e.target.value)
                              }
                            />
                            <span>–</span>
                            <input
                              type="time"
                              aria-label={`${d.name} slot ${si + 1} end`}
                              value={s.end}
                              onChange={(e) =>
                                slot(di, si, "end", e.target.value)
                              }
                            />
                            <button
                              aria-label={`Remove ${d.name} slot ${si + 1}`}
                              className="remove-slot"
                              onClick={() =>
                                updateDay(di, {
                                  slots: d.slots.filter((_, i) => i !== si),
                                })
                              }
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        <button
                          className="add-slot"
                          aria-label={`Add hours for ${d.name}`}
                          onClick={() => {
                            const last = d.slots.at(-1);
                            const h = last
                              ? Math.min(22, Number(last.end.split(":")[0]) + 1)
                              : 10;
                            updateDay(di, {
                              slots: [
                                ...d.slots,
                                {
                                  start: `${String(h).padStart(2, "0")}:00`,
                                  end: `${String(Math.min(23, h + 1)).padStart(2, "0")}:00`,
                                },
                              ],
                            });
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </>
                    ) : (
                      <span className="muted">Unavailable</span>
                    )}
                  </div>
                  <button
                    className="copy-day text-button"
                    disabled={!d.enabled}
                    aria-label={`Copy ${d.name} hours`}
                    onClick={() => {
                      setCopyDay(di);
                      setSelected([]);
                    }}
                  >
                    Copy
                  </button>
                </div>
              ))}
            </div>
            <div className="notice">
              <Shield size={16} />
              <span>
                Changes to your hours only apply to new bookings — calls already
                booked won’t change. Every request needs your approval, and
                unanswered requests expire after 48h or 2h before the call.
              </span>
            </div>
          </section>
          <aside className="availability-side">
            <section className="panel">
              <h2>Unavailable days</h2>
              <p className="muted">
                No one can book you on these days. If your AI agent is on, it
                still takes brand calls.
              </p>
              <div className="blocked-list">
                {data.blocked.map((b) => (
                  <div className="blocked-period" key={b.id}>
                    <div className="blocked-date">
                      <small>
                        {new Date(b.start + "T12:00:00")
                          .toLocaleDateString("en-US", { month: "short" })
                          .toUpperCase()}
                      </small>
                      <strong>
                        {Number(b.start.slice(-2))}
                        {b.end !== b.start ? "–" + Number(b.end.slice(-2)) : ""}
                      </strong>
                    </div>
                    <div>
                      <strong>{b.reason}</strong>
                      <small>Unavailable all day</small>
                    </div>
                    <button
                      className="icon-button"
                      aria-label={`Remove ${b.reason} unavailable days`}
                      onClick={() =>
                        update(
                          "blocked",
                          data.blocked.filter((x) => x.id !== b.id),
                        )
                      }
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                className="button full small"
                onClick={() => {
                  setBlocked(true);
                  setDateStart("");
                  setDateEnd("");
                  setReason("");
                  setBlockError("");
                }}
              >
                Add unavailable days
              </button>
            </section>
            <section className="panel booking-rules">
              <h2>Booking rules</h2>
              <p className="muted">
                Recommended settings — most creators keep these.
              </p>
              <label>
                Break between calls
                <select
                  value={data.breakMinutes}
                  onChange={(e) => update("breakMinutes", e.target.value)}
                >
                  {["0", "5", "10", "15", "30", "60"].map((v) => (
                    <option key={v} value={v}>
                      {v} min
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Notice before a booking
                <select
                  value={data.notice}
                  onChange={(e) => update("notice", e.target.value)}
                >
                  {["2", "6", "12", "24", "48"].map((v) => (
                    <option key={v} value={v}>
                      {v} hours
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Book up to
                <select
                  value={data.advance}
                  onChange={(e) => update("advance", e.target.value)}
                >
                  {["7", "14", "30", "60", "90"].map((v) => (
                    <option key={v} value={v}>
                      {v} days ahead
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="text-button"
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    breakMinutes: "15",
                    notice: "24",
                    advance: "30",
                  }))
                }
              >
                Reset to recommended
              </button>
            </section>
            <section className="panel">
              <h2>Barter collaborations</h2>
              <p className="muted">
                Whether brands can offer you a product-exchange deal instead of
                a paid one — based on your Instagram follower count.
              </p>
              <p className="barter-status">
                <span />
                Available to you — under 10,000 Instagram followers
              </p>
              <p className="muted">
                AI never takes a barter call, even if your AI agent is on.
                You’ll handle those yourself.
              </p>
            </section>
          </aside>
        </div>
      ) : (
        <div className="pricing-grid">
          {(["video", "voice"] as const).map((kind) => (
            <section className="panel pricing-panel" key={kind}>
              <div className="pricing-header">
                {kind === "video" ? <Video size={24} /> : <Phone size={24} />}
                <h2>{kind === "video" ? "Video" : "Voice"} calls</h2>
                <label className="switch">
                  <input
                    aria-label={`Enable ${kind} calls`}
                    type="checkbox"
                    checked={
                      kind === "video" ? data.videoEnabled : data.voiceEnabled
                    }
                    onChange={(e) =>
                      update(
                        kind === "video" ? "videoEnabled" : "voiceEnabled",
                        e.target.checked,
                      )
                    }
                  />
                  <span />
                </label>
              </div>
              <p className="muted">Connect one-on-one with your fans.</p>
              <label htmlFor={`${kind}-duration`}>Call duration</label>
              <input
                id={`${kind}-duration`}
                value={kind === "video" ? "30 minutes" : "15 minutes"}
                readOnly
              />
              <label htmlFor={`${kind}-price`}>Price per call (INR)</label>
              <div className="price-input">
                <span>₹</span>
                <input
                  id={`${kind}-price`}
                  type="number"
                  min="1"
                  value={kind === "video" ? data.videoPrice : data.voicePrice}
                  onChange={(e) =>
                    update(
                      kind === "video" ? "videoPrice" : "voicePrice",
                      Number(e.target.value),
                    )
                  }
                />
              </div>
              <p className="field-hint">
                Your new price applies to future booking requests.
              </p>
            </section>
          ))}
        </div>
      )}
      <div className="booking-link-bar">
        <Globe size={17} />
        <div>
          <small>Your booking page</small>
          <strong>creator.link/{profile.username}</strong>
        </div>
        <button
          className="button rounded small"
          onClick={() => void copyBookingLink()}
        >
          Copy
        </button>
        <button
          className="button primary rounded small"
          onClick={() => navigate("/website")}
        >
          <ArrowUpRight size={14} />
          Open
        </button>
      </div>
      {copyDay !== null && (
        <Modal
          title={`Copy ${data.days[copyDay].name} hours`}
          onClose={() => setCopyDay(null)}
        >
          <p className="muted">
            Apply{" "}
            {data.days[copyDay].slots
              .map((s) => `${formatTime(s.start)} – ${formatTime(s.end)}`)
              .join(", ")}{" "}
            to:
          </p>
          <div className="copy-days">
            <label>
              <input
                type="checkbox"
                checked={selected.length === 6}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? data.days.map((_, i) => i).filter((i) => i !== copyDay)
                      : [],
                  )
                }
              />
              Select all days
            </label>
            {data.days.map(
              (d, i) =>
                i !== copyDay && (
                  <label key={d.name}>
                    <input
                      type="checkbox"
                      checked={selected.includes(i)}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...selected, i]
                            : selected.filter((x) => x !== i),
                        )
                      }
                    />
                    {d.name}
                  </label>
                ),
            )}
          </div>
          <div className="modal-actions">
            <button className="button" onClick={() => setCopyDay(null)}>
              Cancel
            </button>
            <button
              className="button primary"
              disabled={!selected.length}
              onClick={() => {
                const source = data.days[copyDay];
                const unchanged = selected.every(
                  (i) =>
                    data.days[i].enabled &&
                    JSON.stringify(data.days[i].slots) ===
                      JSON.stringify(source.slots),
                );
                update(
                  "days",
                  data.days.map((d, i) =>
                    selected.includes(i)
                      ? {
                          ...d,
                          enabled: true,
                          slots: source.slots.map((s) => ({ ...s })),
                        }
                      : d,
                  ),
                );
                setCopyDay(null);
                setToast(
                  unchanged
                    ? "These days already have the same hours."
                    : "Hours copied to selected days.",
                );
              }}
            >
              <Copy size={14} />
              Copy hours
            </button>
          </div>
        </Modal>
      )}
      {blocked && (
        <Modal title="Add unavailable days" onClose={() => setBlocked(false)}>
          <p className="muted">Choose dates when you won’t be taking calls.</p>
          <div className="calendar-picker">
            <div className="calendar-heading">
              <button
                className="icon-button"
                aria-label="Previous month"
                onClick={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() - 1, 1),
                  )
                }
              >
                <ChevronLeft size={18} />
              </button>
              <strong>
                {month.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </strong>
              <button
                className="icon-button"
                aria-label="Next month"
                onClick={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() + 1, 1),
                  )
                }
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="calendar-grid">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <span key={d}>{d}</span>
              ))}
              {Array.from({ length: month.getDay() }, (_, i) => (
                <i key={"empty" + i} />
              ))}
              {Array.from(
                {
                  length: new Date(
                    month.getFullYear(),
                    month.getMonth() + 1,
                    0,
                  ).getDate(),
                },
                (_, i) => {
                  const s = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
                  return (
                    <button
                      className={
                        s === dateStart || s === dateEnd
                          ? "selected"
                          : dateStart && dateEnd && s > dateStart && s < dateEnd
                            ? "in-range"
                            : ""
                      }
                      aria-label={s}
                      key={i}
                      onClick={() => pickDate(i + 1)}
                    >
                      {i + 1}
                    </button>
                  );
                },
              )}
            </div>
          </div>
          <div className="name-fields">
            <div>
              <label htmlFor="block-start">From</label>
              <input
                id="block-start"
                type="date"
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="block-end">To</label>
              <input
                id="block-end"
                type="date"
                min={dateStart}
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
              />
            </div>
          </div>
          <label htmlFor="block-reason">Reason (optional)</label>
          <input
            id="block-reason"
            placeholder="e.g. Travelling"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          {blockError && (
            <p role="alert" className="field-error">
              {blockError}
            </p>
          )}
          <div className="modal-actions">
            <button className="button" onClick={() => setBlocked(false)}>
              Cancel
            </button>
            <button className="button primary" onClick={addBlock}>
              Add unavailable days
            </button>
          </div>
        </Modal>
      )}
      {leave && (
        <Modal title="You have unsaved changes" onClose={() => setLeave(null)}>
          <p className="muted">
            Save your changes before{" "}
            {leave.startsWith("/") ? "leaving this page" : "switching tabs"}, or
            discard them and continue.
          </p>
          <div className="modal-actions wrap">
            <button className="button" onClick={() => setLeave(null)}>
              Keep editing
            </button>
            <button
              className="button danger-outline"
              onClick={() => {
                setData(JSON.parse(saved));
                continueTo(leave);
              }}
            >
              Discard changes
            </button>
            <button
              className="button primary"
              disabled={busy}
              onClick={async () => {
                if (await save()) continueTo(leave);
              }}
            >
              Save & continue
            </button>
          </div>
        </Modal>
      )}
      {toast && <Toast message={toast} onClose={dismiss} />}
    </>
  );
}
