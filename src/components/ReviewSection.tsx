import { fetchReviews, createReview } from "@/lib/api";
import { Star, MessageCircle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

import { useEffect, useState } from "react";

export default function ReviewSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const getReviews = async () => {
      try {
        const data = await fetchReviews();
        if (data) setReviews(data.slice(0, 8));
      } catch (err) {
        console.error("Failed to fetch reviews", err);
      }
    };
    getReviews();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rating || !text) {
      toast.error("Please fill all fields and select a rating");
      return;
    }
    setSubmitting(true);
    try {
      await createReview({
        customer_name: name,
        rating,
        review_text: text
      });
      toast.success("Review submitted! It will appear after approval. 🌟");
      setName("");
      setRating(0);
      setText("");
    } catch (err: any) {
      toast.error("Failed to submit review");
    }
    setSubmitting(false);
  };

  return (
    <section className="bg-blush py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-px bg-rose" />
            <Star size={16} className="text-gold fill-gold" />
            <div className="w-8 h-px bg-rose" />
          </div>
          <h2 className="font-playfair text-3xl font-bold text-foreground">
            What Our Customers Say
          </h2>
          <p className="font-lato text-muted-foreground mt-2">Real reviews from happy customers</p>
        </div>

        {/* Reviews grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {reviews.map((review) => (
            <div key={review.id} className="bg-card rounded-2xl p-5 shadow-card border border-border/50">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full gradient-rose flex items-center justify-center">
                    <User size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="font-lato font-semibold text-sm text-foreground">{review.customer_name}</p>
                    <p className="font-lato text-xs text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < review.rating ? "text-gold fill-gold" : "text-border"}
                    />
                  ))}
                </div>
              </div>
              <p className="font-lato text-sm text-muted-foreground leading-relaxed">"{review.review_text}"</p>
            </div>
          ))}
        </div>

        {/* Submit review form */}
        <div className="max-w-lg mx-auto bg-card rounded-2xl p-6 shadow-elegant border border-border/50">
          <h3 className="font-playfair text-xl font-semibold text-center mb-5">Share Your Experience</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="font-lato"
              maxLength={100}
            />
            <div>
              <p className="font-lato text-sm text-muted-foreground mb-2">Your Rating</p>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRating(i + 1)}
                    onMouseEnter={() => setHoverRating(i + 1)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <Star
                      size={28}
                      className={cn(
                        "transition-colors cursor-pointer",
                        i < (hoverRating || rating) ? "text-gold fill-gold" : "text-border"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              placeholder="Write your review..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              className="font-lato resize-none"
              maxLength={500}
            />
            <Button
              type="submit"
              disabled={submitting}
              className="w-full gradient-rose text-white shadow-elegant font-lato"
            >
              {submitting ? "Submitting..." : "Submit Review ⭐"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
