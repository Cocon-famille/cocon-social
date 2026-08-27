"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Comment, Member, Post } from "@/lib/types";
import { reactionSummary } from "@/lib/reactions";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "./Avatar";
import { PostMedia } from "./PostMedia";

export function PostCard({ post, currentProfile }: { post: Post; currentProfile: Member }) {
  const router = useRouter();
  const [reactions, setReactions] = useState(post.reactions);
  const [reactedByMe, setReactedByMe] = useState(post.reactedByMe);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [deleted, setDeleted] = useState(false);

  async function toggleReaction() {
    if (pending) return;
    const supabase = createClient();
    setPending(true);

    if (reactedByMe) {
      setReactedByMe(false);
      setReactions((prev) => prev.filter((r) => r.profileId !== currentProfile.id));
      await supabase.from("reactions").delete().match({
        post_id: post.id,
        profile_id: currentProfile.id,
      });
    } else {
      setReactedByMe(true);
      setReactions((prev) => [...prev, { profileId: currentProfile.id, name: currentProfile.name }]);
      await supabase.from("reactions").insert({ post_id: post.id, profile_id: currentProfile.id });
    }
    setPending(false);
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setDraft("");

    const supabase = createClient();
    const { data, error } = await supabase
      .from("comments")
      .insert({ post_id: post.id, author_id: currentProfile.id, body })
      .select("id")
      .single();

    if (!error && data) {
      setComments((prev) => [...prev, { id: data.id, author: currentProfile, body }]);
    }
  }

  async function deleteComment(commentId: string) {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    const supabase = createClient();
    await supabase.from("comments").delete().eq("id", commentId);
  }

  async function deletePost() {
    if (!window.confirm("Supprimer ce post ?")) return;
    setDeleted(true);
    const supabase = createClient();
    await supabase.from("posts").delete().eq("id", post.id);
    router.refresh();
  }

  if (deleted) return null;

  const summary = reactionSummary(reactions.map((r) => r.name));
  const isOwnPost = post.author.id === currentProfile.id;

  return (
    <article className="bg-ivoire rounded-[26px] flex flex-col overflow-hidden">
      <div className="pt-4.5 px-4.5 pb-3 flex items-center gap-3">
        <Avatar member={post.author} />
        <div className="flex flex-col gap-0.5 flex-1">
          <span className="text-lg font-bold leading-none">{post.author.name}</span>
          <span className="text-sm text-discret">{post.timestamp}</span>
        </div>
        {isOwnPost && (
          <button type="button" onClick={deletePost} className="text-sm text-discret">
            Supprimer
          </button>
        )}
      </div>

      {post.media?.kind === "photo" && (
        <p className="px-4.5 pb-3.5 text-lg leading-relaxed">{post.body}</p>
      )}

      {post.media && <PostMedia media={post.media} />}

      {post.media?.kind === "instant" && (
        <p className="px-4.5 pt-3.5 pb-4.5 text-lg leading-relaxed">{post.body}</p>
      )}

      {!post.media && <p className="px-4.5 pb-4.5 text-lg leading-relaxed">{post.body}</p>}

      <div className="px-4.5 pb-4.5 flex flex-col gap-3.5">
        {summary && (
          <div className="flex items-center gap-2 text-sm text-secondaire">
            <span className="w-6 h-6 rounded-full bg-miel flex items-center justify-center flex-none">
              <span className="w-2 h-2 rounded-full bg-ivoire" />
            </span>
            <span>{summary}</span>
          </div>
        )}

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={toggleReaction}
            aria-pressed={reactedByMe}
            className={`flex-1 h-12 rounded-[14px] flex items-center justify-center gap-2 text-lg font-bold ${
              reactedByMe ? "bg-miel text-encre" : "bg-creme text-encre"
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-encre" />
            J&rsquo;adore
          </button>
          <button
            type="button"
            onClick={() => setCommentsOpen((o) => !o)}
            className="flex-1 h-12 rounded-[14px] bg-creme text-encre text-lg font-bold"
          >
            Commenter
          </button>
        </div>

        {commentsOpen && (
          <div className="flex flex-col gap-3 pt-1">
            {comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5">
                <Avatar member={c.author} size="sm" />
                <div className="bg-creme rounded-2xl px-3.5 py-2.5 text-base leading-snug flex-1">
                  <span className="font-bold">{c.author.name} </span>
                  {c.body}
                </div>
                {c.author.id === currentProfile.id && (
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    aria-label="Supprimer le commentaire"
                    className="text-discret text-sm px-1"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <form onSubmit={submitComment} className="flex items-center gap-2.5">
              <Avatar member={currentProfile} size="sm" />
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Écris un mot…"
                className="flex-1 bg-creme rounded-full px-4 py-2.5 text-base outline-none placeholder:text-discret"
              />
            </form>
          </div>
        )}
      </div>
    </article>
  );
}
