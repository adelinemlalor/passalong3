import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CircleHelp, Heart, X } from "lucide-react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";

type TourPath = "/home" | "/swipe" | "/post" | "/messages" | "/profile";

type TourStep = {
  path: TourPath;
  title: string;
  body: string;
  targets: string[];
  postStep?: number;
};

const tab = (path: TourPath) => `.bottom-nav a[href="${path}"]`;

const steps: TourStep[] = [
  {
    path: "/home",
    title: "What Passalong is",
    body: "Passalong is a quiet way to pass things you no longer need to people you actually know — classmates, neighbors, anyone in your circles. You post an item, your circle sees it first, someone claims it, and you arrange pickup together. Nothing is bought or sold: good things just get used instead of thrown away. Let’s walk through it — nothing is posted, claimed or sent while you look around.",
    targets: [],
  },
  {
    path: "/home",
    title: "Home: what’s waiting for you",
    body: "Home gathers items from your circles. “Matched for you” shows items that fit your private wishes, followed by new items and ones ending soon. Tap any item to see the giver’s description, the general pickup area and the Claim button.",
    targets: [tab("/home"), ".app-main .live-section"],
  },
  {
    path: "/home",
    title: "Choose whose items you see",
    body: "Use the circle menu to show one circle or all of them. The people icon opens My circles, where you can see members and copy invite links. The bell shows claims, messages and pickup updates.",
    targets: [".circle-switcher", '.topbar a[aria-label="My circles"]', '.topbar a[aria-label="Notifications"]'],
  },
  {
    path: "/swipe",
    title: "Swipe: one item at a time",
    body: "Swipe right or tap the heart if you’re interested, left or X to pass. Being interested doesn’t claim anything — you choose “Claim it” yourself in the next window.",
    targets: [tab("/swipe"), ".app-main"],
  },
  {
    path: "/post",
    postStep: 1,
    title: "Post, step 1 of 5: add a photo",
    body: "Posting starts here. Add a real photo of your item, just as it is. Continue unlocks once a photo is chosen.",
    targets: [tab("/post"), ".live-form .step-indicators", ".live-form h1"],
  },
  {
    path: "/post",
    postStep: 2,
    title: "Step 2: name it in your own words",
    body: "Give it a short title, pick its condition and, if you like, add a description. Only your words appear — Passalong never adds claims about condition or safety.",
    targets: [".live-form form"],
  },
  {
    path: "/post",
    postStep: 3,
    title: "Step 3: pick a category",
    body: "Choose where it fits. If nothing matches, choose Other and type your own label. Categories help match your item to people’s wishes.",
    targets: [".live-form form"],
  },
  {
    path: "/post",
    postStep: 4,
    title: "Step 4: how pickup works",
    body: "Choose a general pickup area and a pickup style. Never an exact address — you decide later, in private chat, whether to share a spot.",
    targets: [".live-form form"],
  },
  {
    path: "/post",
    postStep: 5,
    title: "Step 5: choose circles and post",
    body: "Pick which of your circles can see it, review the preview, then tap Post. Unclaimed items expire after 7 days, and you can renew, edit or remove them from the item’s page.",
    targets: [".live-form form"],
  },
  {
    path: "/messages",
    title: "Messages: claims become pickup chats",
    body: "When someone claims an item, a private chat opens here between giver and receiver. Pickup must happen within 48 hours (the giver can extend once).",
    targets: [tab("/messages"), ".app-main"],
  },
  {
    path: "/messages",
    title: "Arrange the hand-off together",
    body: "In a chat you can write messages, suggest times and share a pickup spot if you choose. A time is set only when the other person confirms it. After the hand-off, mark it picked up and the receiver can say thanks.",
    targets: [".app-main"],
  },
  {
    path: "/profile",
    title: "You: profile, wishes and history",
    body: "Add your name, photo and good pickup times, keep a private wishlist only you can see, and find My circles, My posts and items you’ve passed along.",
    targets: [tab("/profile"), ".app-main"],
  },
  {
    path: "/profile",
    title: "You’re ready to pass it on",
    body: "You always decide whether to claim, message, schedule or share a location. Reopen this tour anytime with the question mark at the top.",
    targets: [],
  },
];

function sendPostStep(step: number) {
  window.dispatchEvent(new CustomEvent("passalong-tour-post-step", { detail: step }));
}

export function Walkthrough() {
  const [step, setStep] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const current = step === null ? null : steps[step];

  useEffect(() => {
    if (!current) return;
    if (location.pathname !== current.path) {
      void navigate({ to: current.path });
      return;
    }
    let tries = 0;
    let marked: Element[] = [];
    const timer = window.setInterval(() => {
      tries += 1;
      if (current.postStep) sendPostStep(current.postStep);
      const found = current.targets.flatMap(selector => {
        const el = document.querySelector(selector);
        return el ? [el] : [];
      });
      if (found.length === current.targets.length || tries > 15) {
        window.clearInterval(timer);
        marked = found;
        found.forEach(el => el.classList.add("tour-highlight"));
        const scrollTo = found.find(el => !el.closest(".bottom-nav") && !el.closest(".topbar"));
        if (scrollTo) scrollTo.scrollIntoView({ block: "center", behavior: "smooth" });
        else if (!current.targets.length) window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 80);
    return () => {
      window.clearInterval(timer);
      marked.forEach(el => el.classList.remove("tour-highlight"));
    };
  }, [current, location.pathname, navigate]);

  useEffect(() => {
    if (step === null) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") finish(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function finish() {
    if (current?.path === "/post" || location.pathname === "/post") sendPostStep(1);
    setStep(null);
  }

  return (
    <>
      <Button variant="ghost" size="icon" title="Take the Passalong tour" aria-label="Take the Passalong tour" onClick={() => setStep(0)}>
        <CircleHelp aria-hidden={true} />
      </Button>
      {current && step !== null && createPortal(
        <section className="app-tour-card" role="dialog" aria-modal="false" aria-labelledby="tour-title">
          <div className="walkthrough-topline">
            <span className="eyebrow">APP TOUR · {step + 1} of {steps.length}</span>
            <button type="button" className="tour-close" aria-label="Close tour" onClick={finish}><X size={18} /></button>
          </div>
          <div className="step-indicators walkthrough-progress" role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
            {steps.map((item, index) => <span key={item.title} className={index <= step ? "done" : ""} />)}
          </div>
          <h2 id="tour-title" className="tour-title">{current.title}</h2>
          <p className="tour-body">{current.body}</p>
          {step === steps.length - 1 && (
            <Button variant="link" className="walkthrough-privacy-link" asChild>
              <Link to="/how-it-works" onClick={finish}>Read how Passalong works & what we record</Link>
            </Button>
          )}
          <div className="walkthrough-actions">
            <Button variant="outline" onClick={() => setStep(step - 1)} disabled={step === 0}><ArrowLeft /> Back</Button>
            {step === steps.length - 1
              ? <Button onClick={finish}>Got it <Heart /></Button>
              : <Button onClick={() => setStep(step + 1)}>Next <ArrowRight /></Button>}
          </div>
        </section>,
        document.body,
      )}
    </>
  );
}
