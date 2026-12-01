import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { HandHeart, PackageOpen, Users, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhotoPicker } from "@/components/passalong/photo-picker";
import { supabase } from "@/integrations/supabase/client";
import { needsRealName } from "@/lib/passalong/live-rules";
import { useLive } from "./context";

export function PersonAvatar({ name, photo, size = 40 }: { name?: string | null | undefined; photo?: string | null | undefined; size?: number }) {
  const initial = (name ?? "").trim().slice(0, 1).toUpperCase() || "?";
  return photo
    ? <img className="person-avatar" style={{ width: size, height: size }} src={photo} alt={name ?? "Member photo"} />
    : <span className="person-avatar person-initial" style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">{initial}</span>;
}

export function NameGate({ children }: { children: ReactNode }) {
  const { data } = useLive();
  return needsRealName(data.profile?.display_name) ? <NameStep /> : <>{children}</>;
}

function NameStep() {
  const { data, act } = useLive();
  const [name, setName] = useState(""), [photo, setPhoto] = useState(""), [saving, setSaving] = useState(false), [error, setError] = useState("");
  useEffect(() => {
    void supabase.auth.getUser().then(({ data: { user } }) => {
      const meta = user?.user_metadata ?? {};
      const full = String(meta["given_name"] ?? meta["full_name"] ?? meta["name"] ?? "").trim();
      const first = full.split(/\s+/)[0] ?? "";
      if (first) setName(old => old || first);
    });
  }, []);
  async function save() {
    const first = name.trim();
    if (!first || needsRealName(first)) { setError("Please enter your first name."); return; }
    setSaving(true); setError("");
    try {
      let avatar_url = "";
      if (photo) {
        const file = await fetch(photo).then(r => r.blob());
        const path = `${data.userId}/avatar-${crypto.randomUUID()}.jpg`;
        const upload = await supabase.storage.from("item-photos").upload(path, file, { contentType: "image/jpeg" });
        if (upload.error) throw new Error("Your photo didn't upload. Try again, or skip the photo for now.");
        avatar_url = path;
      }
      await act("profile", { display_name: first, ...(avatar_url ? { avatar_url } : {}) });
    } catch (e) { setError(e instanceof Error ? e.message : "Your name could not be saved. Try again."); }
    finally { setSaving(false); }
  }
  return <div className="live-app"><main className="app-main"><div className="flow-page live-form">
    <p className="eyebrow">WELCOME TO PASSALONG</p>
    <h1>What should people call you?</h1>
    <p className="section-intro">Your circle sees your first name next to the things you share, so they know who they're talking to.</p>
    <form className="grid gap-5 mt-6" onSubmit={e => { e.preventDefault(); void save(); }}>
      <label className="form-label">First name<input className="text-input" required maxLength={40} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} /></label>
      <div><p className="form-label mb-3">Profile photo (optional)</p><PhotoPicker image={photo} onChange={setPhoto} /></div>
      {error && <p role="alert" className="live-notice">{error}</p>}
      <Button type="submit" disabled={saving || !name.trim()}>{saving ? "Saving…" : "Continue"}</Button>
    </form>
  </div></main></div>;
}

export function Welcome({ standalone = false }: { standalone?: boolean }) {
  const { data, act, busy } = useLive(), navigate = useNavigate();
  const hasCircle = data.circles.length > 0;
  async function go() {
    if (!data.profile?.welcomed) { try { await act("profile", { welcomed: true }); } catch { /* still let them continue */ } }
    await navigate({ to: hasCircle ? "/home" : "/find-circles" });
  }
  const steps = [
    { Icon: Users, text: "1. Join your circle" },
    { Icon: PackageOpen, text: "2. Post something you don't use" },
    { Icon: Gift, text: "3. Claim what you'd actually use, and pick it up." },
  ];
  return <div className="flow-page welcome-screen">
    <HandHeart className="text-primary" size={40} />
    {standalone && <p className="eyebrow mt-4">HOW PASSALONG WORKS</p>}
    <h1>Pass things on to people you know.</h1>
    <p className="section-intro">Passalong is for giving away things you don't use to people in your circle, your class or your building. Everything is free. Nothing is sold.</p>
    <ol className="welcome-steps">{steps.map(({ Icon, text }) => <li key={text}><span className="welcome-step-icon"><Icon size={20} /></span><span>{text}</span></li>)}</ol>
    <Button className="w-full" disabled={busy} onClick={() => { void go(); }}>{hasCircle ? "Go to my circle" : "Find my circle"}</Button>
  </div>;
}
