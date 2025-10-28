import { apiRequest } from "@/lib/queryClient";

export async function getFavoriteOutfits() {
  const res = await apiRequest("/api/outfits");
  const json = await res.json();
  return (json.outfits || []).filter((o: any) => o.favorite);
}

export async function toggleOutfitFavorite(id: string) {
  const res = await apiRequest(`/api/outfits/${id}/favorite`, { method: "POST" });
  const json = await res.json();
  return json.outfit;
}
