"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Plus,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { AuthBackground, Modal, DemoHelp } from "./ui";
import { writeLocal, type Profile } from "@/lib/storage";
export function ClerkOnboarding() {
  const { user } = useUser();
  return (
    <Onboarding
      initial={{
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        username: "",
      }}
      save={async (p) => {
        await user?.update({
          firstName: p.firstName,
          lastName: p.lastName,
          unsafeMetadata: {
            ...user.unsafeMetadata,
            creatorUsername: p.username,
          },
        });
        if (p.avatar) {
          const blob = await (await fetch(p.avatar)).blob();
          await user?.setProfileImage({ file: blob });
        }
      }}
    />
  );
}
export function Onboarding({
  initial,
  save,
}: {
  initial?: Profile;
  save?: (p: Profile) => Promise<void>;
}) {
  const router = useRouter();
  const [firstName, setFirst] = useState(initial?.firstName || "");
  const [lastName, setLast] = useState(initial?.lastName || "");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [source, setSource] = useState("");
  const [dimensions, setDimensions] = useState({ width: 280, height: 280 });
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  async function loadFile(file?: File) {
    setError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Your photo is too large. Choose a file under 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSource(reader.result as string);
      setZoom(1);
      setPosition({ x: 0, y: 0 });
    };
    reader.onerror = () =>
      setError("Could not open this photo. Please try again.");
    reader.readAsDataURL(file);
  }
  function crop() {
    if (!image.current) return;
    const img = image.current;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 320;
    const ctx = canvas.getContext("2d")!;
    const size = img.parentElement!.clientWidth;
    const scale =
      Math.max(size / img.naturalWidth, size / img.naturalHeight) * zoom;
    const w = img.naturalWidth * scale,
      h = img.naturalHeight * scale;
    ctx.drawImage(
      img,
      (((size - w) / 2 + position.x) * 320) / size,
      (((size - h) / 2 + position.y) * 320) / size,
      (w * 320) / size,
      (h * 320) / size,
    );
    setAvatar(canvas.toDataURL("image/jpeg", 0.86));
    setSource("");
  }
  async function submit() {
    setError("");
    if (!firstName.trim() || !lastName.trim())
      return setError("Please enter your first and last name.");
    if (!/^[a-z0-9_]{3,24}$/.test(username))
      return setError("Use 3–24 lowercase letters, numbers, or underscores.");
    if (["admin", "support", "creators", "test"].includes(username))
      return setError("This username is taken. Try another one.");
    setBusy(true);
    try {
      const p = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username,
        avatar,
      };
      if (save) await save(p);
      if (!writeLocal("profile", p))
        throw Error(
          "Could not save your profile. Please free some browser storage and try again.",
        );
      router.push("/website");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save your profile. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <AuthBackground />
      <section className="auth-card profile-card">
        <div className="auth-content">
          <h1>Complete your profile</h1>
          <p className="auth-subtitle">This is how fans will see you.</p>
          <input
            className="sr-only"
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              void loadFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            className="upload-avatar"
            aria-label={avatar ? "Replace photo" : "Upload profile photo"}
            onClick={() => fileInput.current?.click()}
          >
            {avatar ? (
              <img src={avatar} alt="Your profile" />
            ) : (
              <>
                <UserRound size={38} />
                <span>
                  <Plus size={14} />
                </span>
              </>
            )}
          </button>
          {avatar && (
            <button
              className="text-button replace-photo"
              onClick={() => fileInput.current?.click()}
            >
              Replace Photo
            </button>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <div className="name-fields">
              <div>
                <label htmlFor="first-name">First Name</label>
                <input
                  id="first-name"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirst(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="last-name">Last Name</label>
                <input
                  id="last-name"
                  autoComplete="family-name"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLast(e.target.value)}
                />
              </div>
            </div>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              autoComplete="username"
              placeholder="Choose a username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))
              }
            />
            <p className="username-preview">
              creators.app/{username || "username"}
            </p>
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
            <button
              className="button purple full"
              disabled={busy || !firstName || !lastName || !username}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : null}
              Continue
            </button>
          </form>
        </div>
      </section>
      {!save && <DemoHelp />}
      {source && (
        <Modal title="Crop your photo" onClose={() => setSource("")}>
          <p className="muted">
            Drag to reposition and zoom to get the perfect fit.
          </p>
          <div
            className="crop-area"
            onPointerDown={(e) => {
              pointer.current = {
                x: e.clientX - position.x,
                y: e.clientY - position.y,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!pointer.current || !image.current) return;
              const im = image.current;
              const size = im.parentElement!.clientWidth;
              const scale =
                Math.max(size / im.naturalWidth, size / im.naturalHeight) *
                zoom;
              const mx = (im.naturalWidth * scale - size) / 2,
                my = (im.naturalHeight * scale - size) / 2;
              setPosition({
                x: Math.max(-mx, Math.min(mx, e.clientX - pointer.current.x)),
                y: Math.max(-my, Math.min(my, e.clientY - pointer.current.y)),
              });
            }}
            onPointerUp={() => {
              pointer.current = null;
            }}
          >
            <img
              ref={image}
              src={source}
              alt="Photo to crop"
              draggable={false}
              onLoad={(e) => {
                const im = e.currentTarget;
                const size = im.parentElement!.clientWidth;
                const scale = Math.max(
                  size / im.naturalWidth,
                  size / im.naturalHeight,
                );
                setDimensions({
                  width: im.naturalWidth * scale,
                  height: im.naturalHeight * scale,
                });
              }}
              style={{
                width: dimensions.width,
                height: dimensions.height,
                transform: `translate(${position.x}px,${position.y}px) scale(${zoom})`,
              }}
            />
            <div className="crop-mask" />
          </div>
          <div className="zoom-controls">
            <ZoomOut size={18} />
            <input
              aria-label="Photo zoom"
              type="range"
              min="1"
              max="3"
              step=".01"
              value={zoom}
              onChange={(e) => {
                setZoom(Number(e.target.value));
                setPosition({ x: 0, y: 0 });
              }}
            />
            <ZoomIn size={18} />
            <button
              className="icon-button"
              aria-label="Reset crop"
              onClick={() => {
                setZoom(1);
                setPosition({ x: 0, y: 0 });
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <div className="modal-actions">
            <button className="button" onClick={() => setSource("")}>
              Cancel
            </button>
            <button className="button primary" onClick={crop}>
              Save photo
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
