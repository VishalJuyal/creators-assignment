"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, Check, Info } from "lucide-react";
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" />
      Creators.app
    </span>
  );
}
export function Avatar({
  name,
  src,
  size = "normal",
}: {
  name: string;
  src?: string;
  size?: string;
}) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ background: ["#eee9e4", "#e8e9f3", "#e7eeea"][name.length % 3] }}
    >
      {src ? (
        <img src={src} alt={name} />
      ) : (
        name
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
      )}
    </span>
  );
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d?.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "modal-wide" : ""} ${drawer ? "drawer" : ""}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        closeRef.current();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-head">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Toast({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [message, onClose]);
  return (
    <div role="status" className="toast">
      <span className="toast-icon">
        <Check size={16} />
      </span>
      {message}
      <button
        className="icon-button"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>
    </div>
  );
}
export function DemoHelp() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="demo-pill" onClick={() => setOpen(true)}>
        <Info size={14} /> Demo guide
      </button>
      {open && (
        <Modal title="Try the complete flow" onClose={() => setOpen(false)}>
          <p className="muted">
            This is a local assignment demo. No messages are sent and no real
            calls or payments are made.
          </p>
          <div className="demo-instructions">
            <p>
              <strong>Existing account</strong>
              <br />
              aanya@example.com
              <br />
              Password: Creator123!
            </p>
            <p>
              <strong>New account</strong>
              <br />
              Use any other email and a password with 8+ characters.
            </p>
            <p>
              <strong>Phone / email verification</strong>
              <br />
              Use code <code>123456</code>.
            </p>
            <p>
              Your bookings and settings are saved in this browser. Use Reset
              demo in the account menu to start again.
            </p>
          </div>
          <button
            className="button primary full"
            onClick={() => setOpen(false)}
          >
            Got it
          </button>
        </Modal>
      )}
    </>
  );
}
export function AuthBackground() {
  return (
    <div className="auth-background" aria-hidden="true">
      <header>
        <div className="dummy-logo" />
        <nav>
          Nav 1 <span>Nav 2</span> <span>Nav 3</span> <span>Nav 4</span>
        </nav>
        <span className="dummy-button">Join as a Creator</span>
      </header>
      <div className="dummy-hero">
        <small>PLACEHOLDER EYEBROW TEXT</small>
        <h1>Lo-Fi Dummy Headline Goes Here</h1>
        <p>
          This is placeholder copy for the landing page.
          <br />A simple space to bring your community together.
        </p>
        <div className="dummy-image" />
      </div>
    </div>
  );
}
