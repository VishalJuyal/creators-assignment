"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Video,
  Phone,
  ChevronRight,
  TrendingUp,
  Clock3,
  Info,
  MoreHorizontal,
  ArrowUpRight,
  Sparkles,
  Check,
  Copy,
  Wallet,
  ArrowLeft,
  CalendarCheck,
  Radio,
  MessageCircle,
  BellRing,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
} from "lucide-react";
import { Avatar, Modal, Toast } from "./ui";
import {
  initialBookings,
  money,
  transitionBooking,
  type Booking,
} from "@/lib/model";
import { useLocalState } from "@/lib/storage";
type Action = {
  kind: "accept" | "decline" | "cancel" | "reschedule" | "join";
  booking: Booking;
};
export default function Bookings() {
  const [bookings, setBookings, bookingsReady] = useLocalState(
    "bookings",
    initialBookings,
  );
  const [setup, setSetup] = useLocalState("setup", true);
  const [details, setDetails] = useState<Booking | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [toast, setToast] = useState("");
  const dismiss = useCallback(() => setToast(""), []);
  const [past, setPast] = useState(false);
  const [more, setMore] = useState("");
  const [reason, setReason] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [error, setError] = useState("");
  const [joinReady, setJoinReady] = useState(false);
  const [room, setRoom] = useState<Booking | null>(null);
  const [muted, setMuted] = useState(true);
  const [camera, setCamera] = useState(false);
  useEffect(() => {
    if (bookingsReady) {
      const id = new URLSearchParams(window.location.search).get("call");
      if (id) setDetails(bookings.find((b) => b.id === id) || null);
    }
  }, [bookingsReady]);
  const [agents, setAgents] = useState(false);
  const pending = bookings.filter((b) => b.status === "pending");
  const upcoming = bookings.filter((b) => b.status === "upcoming");
  const history = bookings.filter((b) =>
    ["completed", "declined", "cancelled"].includes(b.status),
  );
  const next = upcoming.find((b) => b.id === "kabir") || upcoming[0];
  const openAction = (kind: Action["kind"], booking: Booking) => {
    setAction({ kind, booking });
    setMore("");
    setReason("");
    setError("");
    setRescheduleDate("");
    setRescheduleTime("");
  };
  function confirm() {
    if (!action) return;
    const b = action.booking;
    if (action.kind === "reschedule") {
      if (!rescheduleDate || !rescheduleTime)
        return setError("Choose a new date and time.");
      if (new Date(`${rescheduleDate}T${rescheduleTime}`) <= new Date())
        return setError("Choose a time in the future.");
      setBookings((all) =>
        all.map((x) =>
          x.id === b.id
            ? {
                ...x,
                date: new Date(rescheduleDate + "T12:00:00").toLocaleDateString(
                  "en-US",
                  { weekday: "short", month: "short", day: "numeric" },
                ),
                day: new Date(rescheduleDate + "T12:00:00")
                  .toLocaleDateString("en-US", { weekday: "short" })
                  .toUpperCase(),
                dayNumber: String(Number(rescheduleDate.slice(-2))),
                time: new Date(
                  rescheduleDate + "T" + rescheduleTime,
                ).toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                }),
              }
            : x,
        ),
      );
      setToast(`Call with ${b.name.split(" ")[0]} rescheduled.`);
    } else if (action.kind === "join") {
      setRoom(b);
      setMuted(true);
      setCamera(false);
    } else {
      const status =
        action.kind === "accept"
          ? "upcoming"
          : action.kind === "decline"
            ? "declined"
            : "cancelled";
      setBookings((all) => transitionBooking(all, b.id, status));
      setToast(
        action.kind === "accept"
          ? `Call with ${b.name.split(" ")[0]} accepted.`
          : `Call ${status}. ${money(b.price)} refund recorded in this demo.`,
      );
    }
    setAction(null);
    setDetails(null);
  }
  async function copyLink(id: string) {
    try {
      await navigator.clipboard.writeText(
        `${location.origin}/bookings?call=${id}`,
      );
      setToast("Call link copied.");
    } catch {
      setToast("Could not copy the link. Please copy the page address.");
    }
    setMore("");
  }
  if (!setup)
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Bookings</h1>
            <p>Turn conversations into connections.</p>
          </div>
        </div>
        <section className="booking-intro">
          <div className="intro-copy">
            <span className="eyebrow">YOUR TIME. YOUR COMMUNITY.</span>
            <h2>
              Make time for
              <br />
              meaningful connections.
            </h2>
            <p>
              Let your fans book a 1:1 call with you. Set your hours, choose
              your prices, and take every conversation on your terms.
            </p>
            <button className="button light" onClick={() => setSetup(true)}>
              Get started <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="intro-art">
            <div className="floating-call">
              <Avatar name="Priya Sharma" />
              <div>
                <strong>A little time. A big impact.</strong>
                <p>1:1 Video call · 30 min</p>
              </div>
              <Video size={22} />
            </div>
            <div className="mini-week">
              {"MTWTFSS".split("").map((d, i) => (
                <span className={i === 2 ? "selected" : ""} key={i}>
                  {d}
                  <b>{12 + i}</b>
                </span>
              ))}
            </div>
          </div>
        </section>
        <div className="intro-features">
          {[
            [
              CalendarDays,
              "Your schedule, your rules",
              "Choose when you’re available.",
            ],
            [Video, "Connect your way", "Offer video and voice calls."],
            [
              Wallet,
              "Get paid for your time",
              "Set a price that works for you.",
            ],
          ].map(([I, t, d]) => {
            const Icon = I as typeof CalendarDays;
            return (
              <div className="panel" key={String(t)}>
                <Icon size={23} />
                <h3>{String(t)}</h3>
                <p className="muted">{String(d)}</p>
              </div>
            );
          })}
        </div>
        <button className="text-button" onClick={() => setSetup(true)}>
          Explore sample bookings <ChevronRight size={14} />
        </button>
      </>
    );
  return (
    <>
      <div className="page-heading">
        <div>
          {past && (
            <button className="back-link" onClick={() => setPast(false)}>
              <ArrowLeft size={14} />
              Bookings
            </button>
          )}
          <h1>{past ? "Past calls" : "Bookings"}</h1>
          <p>
            {past
              ? "Your completed and cancelled conversations."
              : "Manage 1:1 call requests from fans and brands, and your upcoming calls."}
          </p>
        </div>
        <Link className="button manage-button" href="/bookings/availability">
          <CalendarDays size={15} />
          Manage availability & Pricing
        </Link>
      </div>
      {!past && (
        <div className="stats-grid">
          {[
            ["Total live streams", Radio],
            ["Total video calls", Video],
            ["Total audio calls", Phone],
            ["Total bookings", CalendarDays],
          ].map(([label, I]) => {
            const Icon = I as typeof Video;
            return (
              <div className="stat-card" key={String(label)}>
                <div className="stat-top">
                  <Icon size={17} />
                  <div>
                    <span>{String(label)}</span>
                    <strong>1,000</strong>
                  </div>
                </div>
                <p>
                  <TrendingUp size={16} />
                  <span>+12</span> from last week
                </p>
              </div>
            );
          })}
        </div>
      )}
      {past ? (
        <div className="past-list">
          {history.length ? (
            history.map((b) => (
              <div key={b.id} className="past-row">
                <Avatar name={b.name} />
                <div>
                  <strong>{b.name}</strong>
                  <p>
                    {b.date} · {b.type} · {b.duration} min
                  </p>
                </div>
                <span
                  className={`status-chip ${b.status === "completed" ? "green" : ""}`}
                >
                  {b.status}
                </span>
                <strong>{money(b.price)}</strong>
                <button className="button" onClick={() => setDetails(b)}>
                  Details
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <CalendarCheck size={34} />
              <h3>No past calls yet</h3>
              <p>Your completed calls will appear here.</p>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="section-toolbar">
            <button className="text-button" onClick={() => setPast(true)}>
              Past calls <ChevronRight size={14} />
            </button>
          </div>
          <div className="bookings-columns">
            <div className="bookings-main">
              <div className="section-label">
                <span>
                  NEEDS YOUR RESPONSE <b>{pending.length}</b>
                </span>
                <small>
                  Unanswered requests expire after 48h, or 2h before the call.
                </small>
              </div>
              <div className="request-list">
                {pending.length ? (
                  pending.map((b) => (
                    <article className="request-card" key={b.id}>
                      <div className="request-top">
                        <Avatar name={b.name} />
                        <div className="request-person">
                          <div>
                            <strong>{b.name}</strong>
                            <span className="call-type">
                              {b.type === "Video" ? (
                                <Video size={13} />
                              ) : (
                                <Phone size={13} />
                              )}{" "}
                              {b.type} · {b.duration} min
                            </span>
                          </div>
                          <p>
                            @{b.handle} · {b.history}
                          </p>
                        </div>
                        <div className="request-price">
                          <strong>{money(b.price)}</strong>
                          <span className="deadline">
                            <Clock3 size={11} />
                            Respond in {b.expires}
                          </span>
                        </div>
                      </div>
                      <div className="request-time">
                        <CalendarDays size={14} />
                        {b.date} · {b.time}
                      </div>
                      {b.conflict && (
                        <p className="slot-note">
                          <Info size={12} />1 other request for this time - the
                          first one you accept gets the slot
                        </p>
                      )}
                      <div className="request-actions">
                        <button
                          className="text-button"
                          onClick={() => setDetails(b)}
                        >
                          View details <ChevronRight size={13} />
                        </button>
                        <div>
                          <button
                            className="button small"
                            onClick={() => openAction("decline", b)}
                          >
                            Decline
                          </button>
                          <button
                            className="button primary small"
                            onClick={() => openAction("accept", b)}
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="empty-state">
                    <Check size={26} />
                    <h3>You’re all caught up</h3>
                    <p>New call requests will appear here.</p>
                  </div>
                )}
              </div>
              <div className="section-label upcoming-label">
                <span>
                  UPCOMING <b>{upcoming.length}</b>
                </span>
              </div>
              <div className="upcoming-list">
                {upcoming.length ? (
                  upcoming.map((b, i) => (
                    <article className="upcoming-row" key={b.id}>
                      <div
                        className={`date-tile ${b.day === "TODAY" ? "today" : ""}`}
                      >
                        <small>{b.day}</small>
                        <strong>{b.dayNumber}</strong>
                      </div>
                      <Avatar name={b.name} size="small" />
                      <div className="upcoming-person">
                        <strong>{b.name}</strong>
                        <p>
                          {b.type === "Video" ? (
                            <Video size={13} />
                          ) : (
                            <Phone size={13} />
                          )}{" "}
                          {b.time} · {b.type} · {b.duration} min ·{" "}
                          {money(b.price)}
                        </p>
                      </div>
                      {i === 0 ? (
                        <button
                          className={`next-status ${joinReady ? "join-ready" : ""}`}
                          onClick={() =>
                            joinReady ? openAction("join", b) : setDetails(b)
                          }
                        >
                          <Clock3 size={12} />
                          {joinReady ? "Join now" : "Starts in 2h 15m"}
                        </button>
                      ) : (
                        <button
                          className="button small detail-btn"
                          onClick={() => setDetails(b)}
                        >
                          Details
                        </button>
                      )}
                      <div className="more-wrap">
                        <button
                          className="icon-button"
                          aria-label={`More options for ${b.name}`}
                          aria-expanded={more === b.id}
                          onClick={() => setMore(more === b.id ? "" : b.id)}
                        >
                          <MoreHorizontal size={19} />
                        </button>
                        {more === b.id && (
                          <>
                            <button
                              className="menu-dismiss"
                              aria-label="Close call options"
                              onClick={() => setMore("")}
                            />
                            <div className="dropdown-menu">
                              <button
                                onClick={() => {
                                  setDetails(b);
                                  setMore("");
                                }}
                              >
                                View details
                              </button>
                              <button
                                onClick={() => openAction("reschedule", b)}
                              >
                                Reschedule call
                              </button>
                              <button onClick={() => void copyLink(b.id)}>
                                Copy call link
                              </button>
                              <button
                                className="danger-text"
                                onClick={() => openAction("cancel", b)}
                              >
                                Cancel call
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="empty-state">
                    <CalendarDays size={28} />
                    <h3>No upcoming calls</h3>
                    <p>Accepted requests will appear here.</p>
                  </div>
                )}
              </div>
            </div>
            <aside className="bookings-aside">
              {next && (
                <div className="next-call">
                  <div className="next-call-label">
                    <span>{joinReady ? "Call starting" : "Next call"}</span>
                    <small>{joinReady ? "Ready to join" : "in 2h 15m"}</small>
                  </div>
                  <div className="next-call-person">
                    <Avatar name={next.name} />
                    <div>
                      <strong>{next.name}</strong>
                      <p>
                        Today · 4:00 PM · {next.type} · {next.duration} min
                      </p>
                    </div>
                  </div>
                  <button
                    className={`button full ${joinReady ? "light" : ""}`}
                    disabled={!joinReady}
                    onClick={() => openAction("join", next)}
                  >
                    {joinReady ? (
                      <>
                        <Video size={15} />
                        Join now
                      </>
                    ) : (
                      "Opens at 3:50 PM"
                    )}
                  </button>
                  <p className="next-call-hint">
                    You can join 10 minutes before the call.
                  </p>
                </div>
              )}
              <button className="agent-summary" onClick={() => setAgents(true)}>
                <Sparkles size={19} />
                <span>
                  Your AI agent spoke with 2<br />
                  brands — Zomato and Lenskart
                </span>
                <span>
                  View all <ChevronRight size={13} />
                </span>
              </button>
              {!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && (
                <details className="demo-controls">
                  <summary>Preview other states</summary>
                  <button
                    className="text-button"
                    onClick={() => setJoinReady(!joinReady)}
                  >
                    <BellRing size={14} />
                    {joinReady
                      ? "Reset call timer"
                      : "Preview join-call window"}
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setSetup(false)}
                  >
                    Show first-time introduction
                  </button>
                </details>
              )}
            </aside>
          </div>
        </>
      )}
      {details && (
        <Modal title={details.name} drawer onClose={() => setDetails(null)}>
          <div className="drawer-person">
            <Avatar name={details.name} />
            <div>
              <p>@{details.handle} · Fan since Aug 2026</p>
              <span className="status-chip">{details.history}</span>{" "}
              {details.expires && details.status === "pending" && (
                <span className="deadline">Respond in {details.expires}</span>
              )}
            </div>
          </div>
          <div className="detail-facts">
            <div>
              <Video size={18} />
              <section>
                <small>Call</small>
                <strong>
                  {details.type} call · {details.duration} min
                </strong>
              </section>
            </div>
            <div>
              <CalendarDays size={18} />
              <section>
                <small>When</small>
                <strong>
                  {details.date} · {details.time} IST
                </strong>
                {details.conflict && (
                  <p>
                    1 other request for this time — the first one you accept
                    gets the slot
                  </p>
                )}
              </section>
            </div>
            <div>
              <Wallet size={18} />
              <section>
                <small>Payment</small>
                <strong>
                  {money(details.price)}{" "}
                  {["declined", "cancelled"].includes(details.status)
                    ? "refunded (demo)"
                    : "paid"}
                </strong>
                <p>
                  Held safely until you accept. Refunded automatically if you
                  decline.
                </p>
              </section>
            </div>
          </div>
          <div className="fan-message">
            <small>Message from {details.name.split(" ")[0]}</small>
            <p>“{details.message}”</p>
          </div>
          <div className="drawer-actions">
            {details.status === "pending" ? (
              <>
                <button
                  className="button danger-outline"
                  onClick={() => {
                    openAction("decline", details);
                    setDetails(null);
                  }}
                >
                  Decline
                </button>
                <button
                  className="button primary"
                  onClick={() => {
                    openAction("accept", details);
                    setDetails(null);
                  }}
                >
                  Accept
                </button>
              </>
            ) : (
              <button
                className="button primary"
                onClick={() => setDetails(null)}
              >
                Done
              </button>
            )}
          </div>
        </Modal>
      )}
      {action && (
        <Modal
          title={
            action.kind === "accept"
              ? "Accept this call?"
              : action.kind === "decline"
                ? "Decline this request?"
                : action.kind === "cancel"
                  ? "Cancel this call?"
                  : action.kind === "reschedule"
                    ? "Reschedule call"
                    : "Your call is ready"
          }
          onClose={() => setAction(null)}
        >
          <div className="action-person">
            <Avatar name={action.booking.name} />
            <div>
              <strong>{action.booking.name}</strong>
              <p>
                {action.booking.type} · {action.booking.duration} min ·{" "}
                {money(action.booking.price)}
              </p>
            </div>
          </div>
          <p className="muted">
            {action.kind === "accept"
              ? `Your call is scheduled for ${action.booking.date}, ${action.booking.time}.`
              : action.kind === "decline" || action.kind === "cancel"
                ? `${action.booking.name.split(" ")[0]} will be notified and receive a full refund. In this assignment, this updates demo data only.`
                : action.kind === "reschedule"
                  ? "Choose a new time for your conversation."
                  : "This is a demo call preview. Your camera and microphone will not be activated."}
          </p>
          {action.kind === "accept" && action.booking.conflict && (
            <div className="notice">
              <Info size={16} />
              There is another request for this slot. Accepting reserves this
              time for this call.
            </div>
          )}
          {(action.kind === "decline" || action.kind === "cancel") && (
            <>
              <label htmlFor="decline-reason">Add a note (optional)</label>
              <textarea
                id="decline-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Let them know why…"
                rows={3}
              />
            </>
          )}
          {action.kind === "reschedule" && (
            <div className="name-fields">
              <div>
                <label htmlFor="new-date">Date</label>
                <input
                  id="new-date"
                  type="date"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="new-time">Time</label>
                <input
                  id="new-time"
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                />
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button className="button" onClick={() => setAction(null)}>
              {action.kind === "decline" ? "Keep request" : "Go back"}
            </button>
            <button
              className={`button ${action.kind === "decline" || action.kind === "cancel" ? "danger" : "primary"}`}
              onClick={confirm}
            >
              {action.kind === "accept"
                ? "Accept call"
                : action.kind === "decline"
                  ? "Decline & refund"
                  : action.kind === "cancel"
                    ? "Cancel & refund"
                    : action.kind === "reschedule"
                      ? "Save new time"
                      : "Open demo call"}
            </button>
          </div>
        </Modal>
      )}
      {room && (
        <Modal
          title={`Call with ${room.name}`}
          wide
          onClose={() => setRoom(null)}
        >
          <div className="call-room">
            <span className="call-room-badge">
              Demo call · no live connection
            </span>
            <Avatar name={room.name} size="large" />
            <h2>{room.name}</h2>
            <p>Waiting for your guest…</p>
            <div className="self-preview">
              {camera ? <Video size={22} /> : <VideoOff size={22} />}
              <span>You · {camera ? "camera preview" : "camera off"}</span>
            </div>
            <div className="call-controls">
              <button
                className="button"
                aria-label={
                  muted ? "Unmute demo microphone" : "Mute demo microphone"
                }
                onClick={() => setMuted(!muted)}
              >
                {muted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button
                className="button"
                aria-label={
                  camera ? "Turn demo camera off" : "Turn demo camera on"
                }
                onClick={() => setCamera(!camera)}
              >
                {camera ? <Video size={18} /> : <VideoOff size={18} />}
              </button>
              <button
                className="button danger"
                onClick={() => {
                  setRoom(null);
                  setToast("You left the demo call.");
                }}
              >
                <PhoneOff size={18} />
                Leave
              </button>
            </div>
          </div>
          <p className="field-hint">
            These controls preview the call experience. No camera, microphone,
            or conferencing service is connected.
          </p>
        </Modal>
      )}
      {agents && (
        <Modal title="Brand conversations" onClose={() => setAgents(false)}>
          {["Zomato", "Lenskart"].map((n) => (
            <div className="past-row" key={n}>
              <Avatar name={n} />
              <div>
                <strong>{n}</strong>
                <p>Your agent is discussing a collaboration.</p>
              </div>
              <MessageCircle size={18} />
            </div>
          ))}
          <p className="field-hint">
            Sample conversations from the design. No AI service is connected.
          </p>
        </Modal>
      )}
      {toast && <Toast message={toast} onClose={dismiss} />}
    </>
  );
}
