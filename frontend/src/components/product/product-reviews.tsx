import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";

interface Review {
  id: string;
  rating: number;
  comment: string;
  user: { name: string };
}

export function ProductReviews({ productId }: { productId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const reviews = useQuery({ queryKey: ["reviews", productId], queryFn: () => api.get<Review[]>(`/api/reviews/${productId}`) });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      await api.post(`/api/reviews/${productId}`, { rating: Number(data.get("rating")), comment: String(data.get("comment")) });
      setMessage("Review saved.");
      await queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
      await queryClient.invalidateQueries({ queryKey: ["product"] });
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save your review");
    }
  };

  return (
    <section className="mx-auto flex max-w-[640px] flex-col gap-3 px-4 py-6">
      <h2 className="type-title text-text-primary">Buyer reviews</h2>
      {reviews.isError ? <p className="type-body-small text-text-secondary">Reviews could not be loaded.</p> : null}
      {reviews.data?.length === 0 ? <p className="type-body-small text-text-secondary">No reviews yet.</p> : null}
      {reviews.data?.map((r) => (
        <div key={r.id} className="type-body-small text-text-primary">
          <strong>{r.user.name}</strong> · {r.rating}/5
          <p className="text-text-secondary">{r.comment}</p>
        </div>
      ))}
      {user ? (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <label className="type-body-small text-text-primary">
            Your rating{" "}
            <select name="rating" defaultValue="5" className="focus-ring bg-surface-raised">
              {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <textarea name="comment" aria-label="Your review" maxLength={1000} rows={3} placeholder="What did you think?"
            className="focus-ring rounded-surface-soft border border-border-default bg-surface-raised p-3 text-text-primary" />
          {message ? <p role="status" className="type-caption text-text-secondary">{message}</p> : null}
          <Button type="submit">Save review</Button>
        </form>
      ) : null}
    </section>
  );
}
