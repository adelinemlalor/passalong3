import { useState, type ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CircleHelp,
  HandHeart,
  Heart,
  Home,
  Layers,
  MessageCircle,
  PackageOpen,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type WalkthroughStep = {
  title: string;
  description: string;
  Icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
  points: string[];
};

const steps: WalkthroughStep[] = [
  {
    title: "A good thing, passed along",
    description: "Passalong helps useful items find a new home with people in circles you already trust. Here’s the whole journey:",
    Icon: HandHeart,
    points: [
      "1. Post a photo and describe your item in your own words.",
      "2. Circle members discover it on Home, Browse, or Swipe.",
      "3. Someone claims it, opening a private pickup chat.",
      "4. You agree on a pickup together, then mark it picked up.",
      "5. The receiver can say thanks. That’s a successful passalong!",
    ],
  },
  {
    title: "Home: see what’s waiting",
    description: "Home brings together activity from all your circles, or just the circle selected at the top.",
    Icon: Home,
    points: [
      "Matched for you shows items connected to your private wishes.",
      "New in your circles and Ending soon help you find available items.",
      "Recently found a home and This month celebrate your circle’s sharing.",
      "Open any item for its full description, general pickup area, and Claim button. Browse all adds search and category filters.",
    ],
  },
  {
    title: "Swipe: one good thing at a time",
    description: "Swipe is a quicker way to look through available items. You can use the buttons or swipe sideways.",
    Icon: Layers,
    points: [
      "Choose a category, then swipe left or tap X to pass on an item.",
      "Swipe right or tap the heart when you’re interested. This does not claim it yet.",
      "Choose Claim it in the next window, or ask to see more like it.",
      "Your own items and items you’ve passed won’t appear here.",
    ],
  },
  {
    title: "Post: pass something along",
    description: "The Post tab guides you through five short steps. Only you decide what to share and who can see it.",
    Icon: Plus,
    points: [
      "Add a real photo, then write the title, condition, and optional description yourself.",
      "Choose a category, pickup style, and general pickup area—never an exact address.",
      "Select one or more of your circles, review everything, and publish.",
      "Unclaimed items expire after seven days. You can renew, edit, remove, or mark your item as donated from its page.",
    ],
  },
  {
    title: "Claim and arrange pickup",
    description: "The first successful claim reserves the item and opens a private chat with the giver.",
    Icon: PackageOpen,
    points: [
      "Claims have a 48-hour pickup deadline; the giver can extend it by another 48 hours.",
      "Suggest times in chat. The pickup is set only when the other person confirms one.",
      "Share a pickup spot only if you choose. A landmark is fine; your exact address is always your choice.",
      "After the hand-off, mark it picked up. The receiver can then send a thank-you note and photo.",
    ],
  },
  {
    title: "Messages: your pickup chats",
    description: "Every claim creates one private conversation between the giver and receiver. Nothing is sent for you.",
    Icon: MessageCircle,
    points: [
      "Use All, Giving, or Receiving to find the right conversation.",
      "See unread messages, waiting replies, upcoming pickups, and completed hand-offs.",
      "Open a chat to write messages, suggest times, share a spot, or report a concern.",
      "Chat updates appear here in Passalong; keep an eye on the bell for new activity too.",
    ],
  },
  {
    title: "You: your profile and history",
    description: "The You tab keeps your details, wishes, posts, and completed sharing in one place.",
    Icon: UserRound,
    points: [
      "Add your display name, photo, bio, general area, and good pickup times.",
      "Manage match notifications and your private wishlist. Other members can’t see your wishes.",
      "Find My circles, My posts, Passed along history, and shared thank-you notes.",
      "Save profile changes with Save profile. You can also sign out at the bottom.",
    ],
  },
  {
    title: "Circles and notifications",
    description: "The controls at the top help you choose whose items you see and keep up with hand-offs.",
    Icon: Users,
    points: [
      "The people icon opens My circles: see members, copy invite links, start a circle, or find open circles.",
      "Use the circle menu to filter Home and Swipe to one circle, or return to All my circles.",
      "The bell shows claims, messages, pickup updates, wishlist matches, and expiry reminders.",
      "Open a circle’s Members tab to see who belongs. Invite-only circles stay out of discovery.",
    ],
  },
  {
    title: "You’re ready to pass it on",
    description: "A few simple principles keep Passalong comfortable and useful for everyone.",
    Icon: ShieldCheck,
    points: [
      "Items are described by their givers; Passalong doesn’t inspect them or make condition or safety claims.",
      "You always choose whether to claim, message, schedule, or share a location.",
      "Wishes and pickup chats are private. Exact addresses never appear in app-generated item details.",
      "Everything in this tour works on phone and desktop. Reopen it anytime with the question mark above.",
    ],
  },
];

export function Walkthrough() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const current = steps[step]!;
  const Icon = current.Icon;
  const last = step === steps.length - 1;

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setStep(0);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Take the Passalong tour" aria-label="Take the Passalong tour">
          <CircleHelp aria-hidden={true} />
        </Button>
      </DialogTrigger>
      <DialogContent className="walkthrough-dialog">
        <div className="walkthrough-topline">
          <span className="eyebrow">A QUICK TOUR</span>
          <span>{step + 1} of {steps.length}</span>
        </div>
        <div className="step-indicators walkthrough-progress" role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
          {steps.map((item, index) => <span key={item.title} className={index <= step ? "done" : ""} />)}
        </div>
        <div className="walkthrough-icon"><Icon size={28} aria-hidden={true} /></div>
        <DialogTitle className="walkthrough-title">{current.title}</DialogTitle>
        <DialogDescription className="walkthrough-description">{current.description}</DialogDescription>
        <ul className="walkthrough-points">
          {current.points.map(point => <li key={point}><Check size={16} aria-hidden={true} /><span>{point}</span></li>)}
        </ul>
        {last && (
          <DialogClose asChild>
            <Button variant="link" className="walkthrough-privacy-link" asChild>
              <Link to="/how-it-works">Read how Passalong works & what we record</Link>
            </Button>
          </DialogClose>
        )}
        <div className="walkthrough-actions">
          <Button variant="outline" onClick={() => setStep(old => Math.max(0, old - 1))} disabled={step === 0}>
            <ArrowLeft /> Back
          </Button>
          {last ? (
            <DialogClose asChild>
              <Button>Got it <Heart /></Button>
            </DialogClose>
          ) : (
            <Button onClick={() => setStep(old => Math.min(steps.length - 1, old + 1))}>
              Next <ArrowRight />
            </Button>
          )}
        </div>
        <p className="walkthrough-foot"><Bell size={13} aria-hidden={true} /> You can close and reopen this tour anytime.</p>
      </DialogContent>
    </Dialog>
  );
}
