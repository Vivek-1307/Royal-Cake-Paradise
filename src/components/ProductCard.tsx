import { useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { categoryImages } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Link, useNavigate } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  image_url?: string;
  egg_type?: string;
  weight?: string;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const { addToCart, toggleFavourite, isFavourite } = useStore();
  const eggPreference = "Without Egg";
  const fav = isFavourite(product.id);
  const image = product.image_url || categoryImages[product.category] || "/placeholder.svg";

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: image,
      category: product.category,
      eggPreference
    });
    toast.success(`${product.name} (${eggPreference}) added to cart! 🎂`, {
      description: `₹${product.price}`,
    });
  };

  const handleFavourite = () => {
    toggleFavourite({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: image,
      category: product.category,
      description: product.description,
      egg_type: product.egg_type,
    });
    toast.success(fav ? "Removed from favourites" : "Added to favourites! ❤️");
  };

  return (
    <div className="group bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-1 border border-border/50">
      {/* Image */}
      <Link to={`/product/${product.id}`} className="relative overflow-hidden h-48 block">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

        {/* Favourite button */}
        <button
          onClick={handleFavourite}
          className={cn(
            "absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-md",
            fav ? "bg-rose" : "bg-white/90 hover:bg-rose"
          )}
        >
          <Heart
            size={15}
            className={cn("transition-colors", fav ? "text-white fill-white" : "text-rose group-hover:text-white")}
          />
        </button>

        {/* Egg Badge */}
        <div className="absolute top-3 left-3 bg-white/90 px-2 py-0.5 rounded text-[8px] font-bold text-green-700 flex items-center gap-1 shadow-sm uppercase tracking-tighter">
          <div className="w-2 h-2 rounded-full bg-green-700/20 border border-green-700 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-green-700" />
          </div>
          Premium Quality
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-playfair font-semibold text-foreground text-sm leading-snug mb-0.5 line-clamp-2 hover:text-rose transition-colors">
            {product.name}
          </h3>
          <p className="text-rose text-[10px] font-bold uppercase tracking-wider mb-1 font-lato">
            {product.category}
          </p>
        </Link>



        <div className="flex items-center justify-between gap-2">
          <span className="font-playfair font-bold text-rose text-lg">
            ₹{product.price}
          </span>
          <div className="flex gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddToCart}
              className="text-rose border-rose hover:bg-rose/10 text-[10px] h-8 px-2 font-lato transition-all"
            >
              Add
            </Button>
            <Button
              size="sm"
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
                navigate("/order");
              }}
              className="gradient-rose text-white shadow-sm text-[10px] h-8 px-2 font-lato transition-all"
            >
              Order Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
