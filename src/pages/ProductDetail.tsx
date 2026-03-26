import { fetchProductById, fetchReviews, createReview as apiCreateReview } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useStore } from "@/lib/store";
import { categoryImages, getWhatsAppLink } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Heart, ShoppingCart, MessageCircle, Star, ArrowLeft, Send, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  image_url?: string;
  egg_type?: string;
}

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

import { cn } from "@/lib/utils";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, toggleFavourite, isFavourite } = useStore();

  const [eggPreference, setEggPreference] = useState<"With Egg" | "Without Egg">("Without Egg");
  const [reviewForm, setReviewForm] = useState({ name: "", rating: 5, text: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const prodData = await fetchProductById(id);
        setProduct(prodData);

        const revData = await fetchReviews(id);
        if (revData) setReviews(revData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="animate-pulse space-y-6">
            <div className="h-80 bg-muted rounded-2xl" />
            <div className="h-8 bg-muted rounded w-1/2" />
            <div className="h-4 bg-muted rounded w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <p className="font-playfair text-2xl text-muted-foreground">Product not found</p>
          <Button asChild variant="outline" className="mt-4">
            <Link to="/">Back to Shop</Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const image = product.image_url || categoryImages[product.category] || "/placeholder.svg";
  const fav = isFavourite(product.id);
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: image,
      category: product.category,
      eggPreference
    });
    toast.success(`${product.name} (${eggPreference}) added to cart! 🎂`);
  };

  const handleFavourite = () => {
    toggleFavourite({ id: product.id, name: product.name, price: product.price, image_url: image, category: product.category, description: product.description, egg_type: product.egg_type });
    toast.success(fav ? "Removed from favourites" : "Added to favourites! ❤️");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.text.trim()) { toast.error("Please fill all fields"); return; }
    setSubmitting(true);
    try {
      await apiCreateReview({
        product_id: product.id,
        customer_name: reviewForm.name.trim(),
        rating: reviewForm.rating,
        review_text: reviewForm.text.trim()
      });
      toast.success("Review submitted! It will appear after approval. ✨");
      setReviewForm({ name: "", rating: 5, text: "" });
    } catch (err: any) {
      toast.error("Failed to submit review");
    }
    setSubmitting(false);
  };

  const kgValue = product.description?.match(/(\d+\/\d+kg|\d+g)/)?.[0] || "";
  const whatsappMsg = `Hi! I'd like to order:
name: 
cake: ${product.name}
kg: 
place: 
cash paid: (cash on delivery or Gpay)
egg preference: `;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Breadcrumb */}
        <Link to="/" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-rose font-lato text-sm mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Shop
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Image */}
          <div className="relative rounded-2xl overflow-hidden shadow-elegant">
            <img src={image} alt={product.name} className="w-full h-[400px] object-cover" />
            <button
              onClick={handleFavourite}
              className={cn(
                "absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all",
                fav ? "bg-rose" : "bg-white/90 hover:bg-rose"
              )}
            >
              <Heart size={18} className={cn(fav ? "text-white fill-white" : "text-rose")} />
            </button>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center">
            <p className="text-muted-foreground font-lato text-sm mb-1">{product.category}</p>
            <h1 className="font-playfair text-3xl font-bold text-foreground mb-3">{product.name}</h1>
            {avgRating && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} size={16} className={cn(s <= Math.round(Number(avgRating)) ? "text-gold fill-gold" : "text-muted-foreground")} />
                  ))}
                </div>
                <span className="font-lato text-sm text-muted-foreground">{avgRating} ({reviews.length} reviews)</span>
              </div>
            )}
            {product.description && (
              <p className="font-lato text-muted-foreground mb-4">{product.description}</p>
            )}
            <p className="font-playfair text-3xl font-bold text-rose mb-6">₹{product.price}</p>

            {/* Egg Preference Selection */}
            <div className="space-y-3 mb-8">
              <p className="text-sm font-bold uppercase tracking-wider text-rose">Choose Preference:</p>
              <div className="flex gap-4">
                {["With Egg", "Without Egg"].map((opt) => (
                  <label key={opt} className={cn(
                    "flex-1 flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all",
                    eggPreference === opt ? "bg-rose text-white border-rose shadow-md" : "bg-muted text-muted-foreground border-border hover:border-rose/50"
                  )}>
                    <input
                      type="radio"
                      name="eggPreference"
                      value={opt}
                      checked={eggPreference === opt}
                      onChange={(e) => setEggPreference(e.target.value as any)}
                      className="sr-only"
                    />
                    <span className="text-sm font-bold">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button onClick={handleAddToCart} variant="outline" className="h-12 text-rose border-rose hover:bg-rose/10 font-lato gap-2 flex-1 shadow-sm">
                <ShoppingCart size={18} /> Add to Cart
              </Button>
              <Button
                onClick={() => {
                  const { buyNow } = useStore.getState();
                  buyNow({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image_url: image,
                    category: product.category,
                    eggPreference
                  });
                  window.location.href = "/order";
                }}
                className="h-12 gradient-rose text-white shadow-elegant font-bold uppercase tracking-widest font-lato gap-2 flex-1"
              >
                <ShoppingBag size={18} /> Order Now
              </Button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="space-y-8">
          <h2 className="font-playfair text-2xl font-bold text-foreground">Customer Reviews</h2>

          {reviews.length > 0 ? (
            <div className="grid gap-4">
              {reviews.map(r => (
                <div key={r.id} className="bg-card rounded-2xl p-5 border border-border/50 shadow-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-lato font-semibold text-foreground">{r.customer_name}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star key={s} size={14} className={cn(s <= r.rating ? "text-gold fill-gold" : "text-muted-foreground")} />
                      ))}
                    </div>
                  </div>
                  <p className="font-lato text-sm text-muted-foreground">{r.review_text}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground font-lato">No reviews yet. Be the first to review!</p>
          )}

          {/* Review form */}
          <div className="bg-card rounded-2xl p-6 border border-border/50 shadow-card">
            <h3 className="font-playfair font-semibold mb-4">Write a Review</h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Input placeholder="Your name" value={reviewForm.name} onChange={e => setReviewForm({ ...reviewForm, name: e.target.value })} maxLength={100} required />
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button key={s} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: s })}>
                      <Star size={22} className={cn("transition-colors", s <= reviewForm.rating ? "text-gold fill-gold" : "text-muted-foreground hover:text-gold")} />
                    </button>
                  ))}
                </div>
              </div>
              <Textarea placeholder="Share your experience..." value={reviewForm.text} onChange={e => setReviewForm({ ...reviewForm, text: e.target.value })} rows={3} maxLength={500} required />
              <Button type="submit" disabled={submitting} className="gradient-rose text-white font-lato gap-2">
                <Send size={16} /> {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
