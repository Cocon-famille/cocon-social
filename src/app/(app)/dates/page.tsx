import { EmptyState } from "@/components/EmptyState";

export default function DatesPage() {
  return (
    <EmptyState
      title="Aucune date à venir"
      body="C’est l’anniversaire de quelqu’un bientôt ? Ajoute-le ici pour que toute la famille pense à fêter ça."
    />
  );
}
