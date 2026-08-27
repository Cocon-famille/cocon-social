export type Member = {
  id: string;
  name: string;
  initials: string;
  avatarColor: "terracotta" | "sauge";
};

export type Comment = {
  id: string;
  author: Member;
  body: string;
};

export type ReactionEntry = {
  profileId: string;
  name: string;
};

export type Post = {
  id: string;
  author: Member;
  timestamp: string;
  body: string;
  media?: {
    kind: "photo" | "instant";
    url: string;
    durationLabel?: string;
  };
  reactions: ReactionEntry[];
  reactedByMe: boolean;
  comments: Comment[];
};
