import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/lib/store";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function Favourites() {
  const { favourites } = useStore();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <h1 className="font-playfair text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
          <Heart size={28} className="text-rose fill-rose" />
          My Favourites
        </h1>
        <p className="font-lato text-muted-foreground mb-8">
          {favourites.length > 0
            ? `${favourites.length} cake${favourites.length > 1 ? "s" : ""} saved`
            : "No favourites yet"}
        </p>

        {favourites.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={64} className="text-muted mx-auto mb-4" />
            <h2 className="font-playfair text-2xl text-foreground mb-3">No favourites yet</h2>
            <p className="font-lato text-muted-foreground mb-6">
              Tap the ❤️ on any cake to save it here!
            </p>
            <Button asChild className="gradient-rose text-white shadow-elegant font-lato">
              <Link to="/">Browse Cakes</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {favourites.map((item) => (
              <ProductCard
                key={item.id}
                product={{
                  id: item.id,
                  name: item.name,
                  price: item.price,
                  category: item.category,
                  description: item.description,
                  egg_type: item.egg_type,
                  image_url: item.image_url,
                }}
              />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
