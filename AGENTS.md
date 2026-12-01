<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Application architecture
- Keep the public Cloud URL and publishable-key fallbacks in Vite's build configuration while preferring injected preview bindings; published browser bundles must not depend on ignored local environment files.
- Keep real member data in Lovable Cloud and use authenticated server functions plus RLS; browser state is never an authority for access or claims.
- Use the `_authenticated` layout for private screens and one top-level leaf per public invite/item preview; this preserves safe deep links and metadata.
- Keep welcome setup on Home and the dedicated onboarding page, never in the shared layout; optional setup must not intercept other tabs or its own item/wishlist links.
- Use database transactional actions and row locks for claims and hand-off transitions; this prevents races and privilege escalation.
- Keep user roles separate from profiles, with no client role writes; profile edits must never grant privileges.
- Keep the sole live matching predicate in src/lib/matching.ts, shared by the evaluator and trusted server synchronization; revision-checked database application prevents stale matching writes.
- Use a single root auth subscriber, query cache teardown on sign-out, and scoped live query keys; this prevents stale protected screens.
- Keep deferred prototype modules behind off-by-default feature flags and do not mount their state provider in the live app; this preserves the original work without exposing sample records.
- Use private photo storage and signed links; public signing is authorized by a narrow safe-preview RPC, never an arbitrary client-supplied path.
- Keep global visual roles in semantic CSS tokens and reuse the Button component; this preserves theming and the familiar visual style.
- Keep expiration, reminders and quiet-hour match delivery in one authenticated hourly job, while claim checks enforce exact deadlines transactionally; this bounds scheduled work.
- Keep analytics columns limited to event type, actor, item, circle, timestamp and test marker; this makes private text impossible to attach to an event and isolates test activity.
- Keep circle ownership and active/pending membership transactional in circle_action, separate from app-admin roles; owner actions and the five-circle cap must never depend on browser state.
- Use item_circles for inventory, claims, photo access, notifications and matching eligibility; retain items.circle_id only as first-selected preview and event attribution to preserve existing links.
- Return circle invite tokens only through permission-scoped my_circles; discovery and private member profiles use narrow authenticated RPCs with signed private photos.
- Keep category identifiers stable and labels/order in categories; every live picker reads that list and custom-category normalization stays in the sole matching module.
- Only category_action may promote custom labels and migrate their items/wishes atomically; events carry category identifiers rather than typed labels.
- Member profiles use a narrow shared-circle RPC with abbreviated names and writer-approved kind words; pickup and email preferences remain owner-only profile fields.
- Chat actions lock claims and require active participants; time cards require the other participant's explicit confirmation, and data-free private doorbells only invalidate authenticated reads.
- Pickup suggestions use Los Angeles local time in pickup-rules; calendar exports contain title/time only, and private spot text never enters analytics.

- Home activity uses an authenticated aggregate across active item audiences and deduplicates shared items and members; completed timestamps come from claims, not item post dates.
- Admin reply rates count mature claims only and inspect sender/timestamps without exporting message text; this avoids penalizing claims before their reply window ends.
- Placeholder names ("Circle member") are blocked by NameGate inside the _authenticated layout and never displayed (personName); a real first name is required before any screen.
- The one-time welcome screen is tracked by profiles.welcomed (set via the profile action) and shown from Home; /welcome re-opens it without changing the flag.
- PhotoPicker re-encodes every photo to JPEG in the browser so preview and upload match (HEIC and oversized files used to fail silently).
- Item photos use a shared native-first image renderer with lazy browser-only HEIC decoding; this displays legacy uploads without changing private storage or item records.
