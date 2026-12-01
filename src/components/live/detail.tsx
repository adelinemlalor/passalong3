import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Copy, MapPin, PackageOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { categoryLabel } from "@/lib/passalong/category-rules";
import { CategoryPicker } from "./category-picker";
import { useLive } from "./context";
import { available, ItemCard } from "./feed";
import { moreLike } from "@/lib/passalong/home-rules";
import { getMemberProfile } from "@/lib/passalong/circles.functions";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { ConditionDisclosure, InvalidLink } from "./failure";
import { PersonAvatar } from "./welcome";
import { personName } from "@/lib/passalong/live-rules";
import { PhotoPicker } from "@/components/passalong/photo-picker";
import { supabase } from "@/integrations/supabase/client";
import { ItemPhoto } from "@/components/passalong/item-photo";
export function MemberDetail({ id }: { id: string }) {
  const { data, act, busy } = useLive(),
    navigate = useNavigate();
  const item = data.items.find((i) => i.id === id),
    seen = useRef(false);
  const [editing, setEditing] = useState(false),
    [title, setTitle] = useState(item?.title ?? ""),
    [category, setCategory] = useState(item?.category ?? ""),
    [missed, setMissed] = useState(false),
    [newPhoto, setNewPhoto] = useState(""),
    [photoError, setPhotoError] = useState("");
  const memberFn=useServerFn(getMemberProfile);
  const sharedCircle=item?.circle_ids.find(cid=>data.circles.some(c=>c.id===cid));
  const profile=useQuery({queryKey:["item-giver",data.userId,item?.giver_id,sharedCircle],queryFn:()=>sharedCircle&&item?memberFn({data:{id:sharedCircle,memberId:item.giver_id}}):null,enabled:Boolean(sharedCircle&&item)});
  const [customCategory,setCustomCategory]=useState(item?.custom_category??"");
  useEffect(() => {
    if (item && !seen.current) {
      seen.current = true;
      void act("event", { item_id: id, name: "item_link_opened" });
    }
  }, [id, item, act]);
  if (!item || ["removed", "donated", "expired"].includes(item.status) && item.giver_id !== data.userId)
    return (
      <InvalidLink />
    );
  const own = item.giver_id === data.userId,
    claim = data.claims.find((c) => c.item_id === id && c.status !== "expired"),
    person = data.people.find((p) => p.id === item.giver_id),
    watching = data.watchers.some((w) => w.item_id === id);
  async function share() {
    await navigator.clipboard.writeText(
      `Giving this away on Passalong: ${item?.title}\n${window.location.origin}/i/${id}`,
    );
    await act("event", { item_id: id, name: "item_shared" });
    toast.success("Link and message copied.");
  }
  async function claimItem() {
    try {
      const result = await act("claim", { item_id: id });
      if (result.id) await navigate({ to: "/messages/$id", params: { id: result.id } });
    } catch (e) { if (e instanceof Error && e.message.includes("Just missed it")) setMissed(true); }
  }
  return (
    <div className="detail-page">
      <Link className="back-link" to="/home">
        ← Back to your circle
      </Link>
      <div className="detail-grid">
        <div className="detail-photo">
          <ItemPhoto src={item.photo_url} alt={item.title} />
        </div>
        <section className="detail-info">
          <p className="eyebrow">{data.circles.filter((c) => item.circle_ids.includes(c.id)).map(c=>c.name).join(" · ")}</p>
          <h1>{item.title}</h1>
          <p className="text-sm text-muted-foreground">
            {item.condition} · {categoryLabel(item.category,item.custom_category,data.categories)}
          </p>
          <ConditionDisclosure />
          {item.description && <p className="detail-description">{item.description}</p>}
          <div className="detail-facts">
            <div>
              <MapPin />
              <span>
                <small>General pickup area</small>
                {item.pickup_style && `${item.pickup_style} · `}{item.pickup_area}
              </span>
            </div>
          </div>
          <div className="giver-panel"><PersonAvatar name={person?.display_name} photo={person?.photo} size={48}/><div><strong className="block">Posted by {personName(person?.display_name)}</strong>{profile.data?.bio && <p>{profile.data.bio.split(/\r?\n/)[0]}</p>}{sharedCircle&&person&&<Button asChild variant="link" className="p-0"><Link to="/c/$id/member/$memberId" params={{id:sharedCircle,memberId:person.id}}>View profile</Link></Button>}{profile.isError&&<Button variant="link" onClick={()=>profile.refetch()}>Try loading profile again</Button>}</div></div>
          <p className="text-xs text-muted-foreground">The giver shares the exact spot in the chat after you claim, if they choose.</p>
          <div className="grid gap-3 mt-6">
            {own ? (
              <>
                <strong>{item.status.replace("_", " ")}</strong>
                {["available", "expired"].includes(item.status) && (
                  <>
                    <Button
                      disabled={busy}
                      variant="outline"
                      onClick={() => act("renew", { item_id: id })}
                    >
                      Renew for 7 days
                    </Button>
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={busy} variant="ghost" onClick={() => setEditing(!editing)}>
                        Edit title & category
                      </Button>
                      <Button
                        disabled={busy}
                        variant="ghost"
                        onClick={() => act("donate", { item_id: id })}
                      >
                        Mark as donated
                      </Button>
                      <Button
                        disabled={busy}
                        variant="ghost"
                        onClick={() => act("remove", { item_id: id })}
                      >
                        Remove
                      </Button>
                    </div>
                  </>
                )}
                {claim && (
                  <Button asChild>
                    <Link to="/messages/$id" params={{ id: claim.id }}>
                      Open pickup chat
                    </Link>
                  </Button>
                )}
              </>
            ) : available(item) && !missed ? (
              <Button className="claim-button" disabled={busy} onClick={claimItem}>
                Claim it
              </Button>
            ) : claim && claim.receiver_id === data.userId ? (
              <Button asChild>
                <Link to="/messages/$id" params={{ id: claim.id }}>
                  Open pickup chat
                </Link>
              </Button>
            ) : (
              <>
                <strong>
                  {missed ? "Just missed it — someone claimed this a moment ago." : item.status === "claimed" ? "Someone already claimed this." : item.status.replace("_", " ")}
                </strong>
                {(item.status === "claimed" || missed) && (
                  <Button
                    disabled={busy || watching}
                    variant="outline"
                    onClick={() => act("watch", { item_id: id })}
                  >
                    {watching ? "We'll notify you" : "Notify me if it's free again"}
                  </Button>
                )}
                <Button variant="outline" asChild><Link to="/browse" search={{ category: item.category }}>See similar items</Link></Button>
              </>
            )}
            {!["removed", "expired", "donated"].includes(item.status) && (
              <Button variant="outline" onClick={share}>
                <Copy />
                Share to group chat
              </Button>
            )}
          </div>
          {editing && (
            <form
              className="grid gap-3 mt-5"
              onSubmit={async (e) => {
                e.preventDefault();
                setPhotoError("");
                let photo_path = "";
                if (newPhoto) {
                  const file = await fetch(newPhoto).then((r) => r.blob());
                  const path = `${data.userId}/${crypto.randomUUID()}.jpg`;
                  const upload = await supabase.storage.from("item-photos").upload(path, file, { contentType: "image/jpeg" });
                  if (upload.error) { setPhotoError("Your new photo didn't upload. Try again or choose another photo."); return; }
                  photo_path = path;
                }
                await act("edit_item", { item_id: id, title, category,custom_category:customCategory, ...(photo_path ? { photo_path } : {}) });
                setNewPhoto("");
                setEditing(false);
              }}
            >
              <label className="form-label">
                Title
                <input
                  required
                  maxLength={80}
                  className="text-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <CategoryPicker categories={data.categories} value={category} onChange={setCategory} custom={customCategory} onCustomChange={setCustomCategory}/>
              <div><p className="form-label mb-3">Photo</p><PhotoPicker image={newPhoto || item.photo_url} onChange={setNewPhoto} /></div>
              {photoError && <p role="alert" className="live-notice">{photoError}</p>}
              <Button type="submit" disabled={busy}>
                Save changes
              </Button>
            </form>
          )}
        </section>
      </div>
      <section className="live-section"><h2>More like this</h2><p className="section-intro">Another good find in your shared circles.</p>{moreLike(item,data.items).length?<div className="live-grid">{moreLike(item,data.items).map(other=><ItemCard key={other.id} item={other}/>)}</div>:<div className="empty-state"><PackageOpen size={32}/><p>No similar items just yet. There may be something good in another category.</p><Button asChild variant="outline"><Link to="/browse">Browse your circles</Link></Button></div>}</section>
    </div>
  );
}
