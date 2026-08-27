"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Member } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { Avatar } from "./Avatar";

function readVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve(Math.round(video.duration) || null);
    };
    video.onerror = () => resolve(null);
    video.src = URL.createObjectURL(file);
  });
}

export function Composer({
  householdId,
  currentProfile,
}: {
  householdId: string;
  currentProfile: Member;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [posting, setPosting] = useState(false);
  const expanded = body.trim().length > 0 || file !== null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (posting || (!body.trim() && !file)) return;
    setPosting(true);

    const supabase = createClient();
    let mediaKind: "photo" | "instant" | null = null;
    let mediaPath: string | null = null;
    let durationSeconds: number | null = null;

    if (file) {
      mediaKind = file.type.startsWith("video/") ? "instant" : "photo";
      if (mediaKind === "instant") {
        durationSeconds = await readVideoDuration(file);
      }
      const path = `${householdId}/${crypto.randomUUID()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file);
      if (uploadError) {
        setPosting(false);
        return;
      }
      mediaPath = path;
    }

    const { error } = await supabase.from("posts").insert({
      household_id: householdId,
      author_id: currentProfile.id,
      body: body.trim(),
      media_kind: mediaKind,
      media_path: mediaPath,
      media_duration_seconds: durationSeconds,
    });

    setPosting(false);
    if (!error) {
      setBody("");
      setFile(null);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-ivoire rounded-[22px] px-4.5 py-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar member={currentProfile} />
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Raconte quelque chose…"
          className="flex-1 text-lg outline-none placeholder:text-discret bg-transparent"
        />
        <button
          type="button"
          aria-label="Ajouter une photo ou un Instant"
          onClick={() => fileInputRef.current?.click()}
          className="w-[38px] h-[38px] rounded-xl bg-creme flex items-center justify-center flex-none"
        >
          <span className="w-4 h-3.5 rounded-[3px] border-2 border-terracotta box-border" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>

      {file && (
        <div className="flex items-center justify-between gap-3 bg-creme rounded-2xl px-3.5 py-2.5 text-sm text-secondaire">
          <span>{file.type.startsWith("video/") ? "Instant · " : "Photo · "}{file.name}</span>
          <button type="button" onClick={() => setFile(null)} className="font-bold text-terracotta">
            Retirer
          </button>
        </div>
      )}

      {expanded && (
        <button
          type="submit"
          disabled={posting}
          className="h-12 rounded-[14px] bg-terracotta text-ivoire text-lg font-bold disabled:opacity-60"
        >
          {posting ? "Un instant…" : "Partager"}
        </button>
      )}
    </form>
  );
}
