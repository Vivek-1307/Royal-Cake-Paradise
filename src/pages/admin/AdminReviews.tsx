import { fetchAdminReviews, approveReview, deleteReview } from "@/lib/api";
import { toast } from "sonner";
import { Star, Check, Trash2, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  is_approved: boolean;
  created_at: string;
}

import { useEffect, useState } from "react";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");

  useEffect(() => {
    fetchReviewsData();
  }, []);

  const fetchReviewsData = async () => {
    try {
      const data = await fetchAdminReviews();
      if (data) setReviews(data);
    } catch (err: any) {
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await approveReview(id);
      toast.success("Review approved!");
      fetchReviewsData();
    } catch (err: any) {
      toast.error("Failed to approve");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview(id);
      toast.success("Deleted");
      fetchReviewsData();
    } catch (err: any) {
      toast.error("Failed to delete");
    }
  };

  const filtered = reviews.filter(r => {
    if (filter === "pending") return !r.is_approved;
    if (filter === "approved") return r.is_approved;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Filter */}
      <div className="flex gap-2">
        {(["all", "pending", "approved"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm font-lato font-medium transition-all capitalize",
              filter === f ? "gradient-rose text-white shadow-elegant" : "bg-muted text-muted-foreground hover:bg-blush"
            )}
          >
            {f}
            {f === "pending" && (
              <span className="ml-1.5 bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {reviews.filter(r => !r.is_approved).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Reviews grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl h-32 animate-pulse" />
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-2 text-center py-10 text-muted-foreground font-lato">No reviews</div>
        ) : filtered.map(review => (
          <div key={review.id} className={cn("bg-card rounded-2xl p-4 shadow-card border", review.is_approved ? "border-green-200" : "border-amber-200")}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full gradient-rose flex items-center justify-center">
                  <User size={14} className="text-white" />
                </div>
                <div>
                  <p className="font-lato font-semibold text-sm">{review.customer_name}</p>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={11} className={i < review.rating ? "text-gold fill-gold" : "text-border"} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5">
                {!review.is_approved && (
                  <button
                    onClick={() => handleApprove(review.id)}
                    className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                    title="Approve"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(review.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <p className="font-lato text-sm text-muted-foreground mb-2">"{review.review_text}"</p>
            <div className="flex items-center justify-between">
              <span className={cn("text-xs px-2 py-0.5 rounded-full font-lato font-medium",
                review.is_approved ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700")}>
                {review.is_approved ? "✓ Approved" : "⏳ Pending"}
              </span>
              <span className="font-lato text-xs text-muted-foreground">
                {new Date(review.created_at).toLocaleDateString("en-IN")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
