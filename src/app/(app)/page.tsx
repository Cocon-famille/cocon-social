import { Composer } from "@/components/Composer";
import { PostCard } from "@/components/PostCard";
import { EmptyState } from "@/components/EmptyState";
import { getSessionContext } from "@/lib/supabase/session";
import { formatRelativeFr } from "@/lib/format-time";
import type { Comment, Member, Post, ReactionEntry } from "@/lib/types";

type ProfileRow = { id: string; full_name: string; initials: string; avatar_color: string };

function toMember(row: ProfileRow): Member {
  return {
    id: row.id,
    name: row.full_name,
    initials: row.initials,
    avatarColor: row.avatar_color === "sauge" ? "sauge" : "terracotta",
  };
}

export default async function FeedPage() {
  const { supabase, householdId, profile } = await getSessionContext();

  const { data: postRows } = await supabase
    .from("posts")
    .select(
      "id, body, media_kind, media_path, media_duration_seconds, created_at, author:profiles!posts_author_id_fkey(id, full_name, initials, avatar_color)",
    )
    .eq("household_id", householdId)
    .order("created_at", { ascending: false });

  const posts = postRows ?? [];
  const postIds = posts.map((p) => p.id);

  const [{ data: reactionRows }, { data: commentRows }] = await Promise.all([
    postIds.length
      ? supabase
          .from("reactions")
          .select("post_id, profile_id, profiles(id, full_name, initials, avatar_color)")
          .in("post_id", postIds)
      : Promise.resolve({ data: [] as never[] }),
    postIds.length
      ? supabase
          .from("comments")
          .select("id, post_id, body, author:profiles(id, full_name, initials, avatar_color)")
          .in("post_id", postIds)
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [] as never[] }),
  ]);

  const mediaPaths = posts.map((p) => p.media_path).filter((p): p is string => Boolean(p));
  const signedUrlByPath = new Map<string, string>();
  if (mediaPaths.length) {
    const { data: signed } = await supabase.storage.from("media").createSignedUrls(mediaPaths, 3600);
    signed?.forEach((s) => {
      if (s.signedUrl) signedUrlByPath.set(s.path ?? "", s.signedUrl);
    });
  }

  const feed: Post[] = posts.map((p) => {
    const author = toMember(p.author as unknown as ProfileRow);

    const reactions: ReactionEntry[] = (reactionRows ?? [])
      .filter((r) => r.post_id === p.id)
      .map((r) => ({
        profileId: r.profile_id,
        name: (r.profiles as unknown as ProfileRow)?.full_name ?? "",
      }));

    const comments: Comment[] = (commentRows ?? [])
      .filter((c) => c.post_id === p.id)
      .map((c) => ({
        id: c.id,
        author: toMember(c.author as unknown as ProfileRow),
        body: c.body,
      }));

    const media =
      p.media_kind && p.media_path && signedUrlByPath.has(p.media_path)
        ? {
            kind: p.media_kind as "photo" | "instant",
            url: signedUrlByPath.get(p.media_path)!,
            durationLabel:
              p.media_kind === "instant" && p.media_duration_seconds
                ? `0:${String(p.media_duration_seconds).padStart(2, "0")}`
                : undefined,
          }
        : undefined;

    return {
      id: p.id,
      author,
      timestamp:
        p.media_kind === "instant" && media?.durationLabel
          ? `${formatRelativeFr(p.created_at)} · Instant de ${media.durationLabel}`
          : formatRelativeFr(p.created_at),
      body: p.body,
      media,
      reactions,
      reactedByMe: reactions.some((r) => r.profileId === profile.id),
      comments,
    };
  });

  return (
    <>
      <Composer householdId={householdId} currentProfile={profile} />
      {feed.length === 0 && (
        <EmptyState
          title="Rien de neuf aujourd’hui"
          body="Et si tu racontais ta journée ? Seuls les invités voient ce que tu postes."
        />
      )}
      {feed.map((post) => (
        <PostCard key={post.id} post={post} currentProfile={profile} />
      ))}
    </>
  );
}
