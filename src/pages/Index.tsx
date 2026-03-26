import heroImg from "@/assets/hero-banner.jpg";
import cupcakesImg from "@/assets/cupcakes.jpg";
import dreamCakesImg from "@/assets/dream-cakes.jpg";
import bentoCakesImg from "@/assets/bento-cakes.jpg";
import customizeCakesImg from "@/assets/customize-cakes.jpg";
import browniesImg from "@/assets/brownies.jpg";
import teaCakesImg from "@/assets/tea-cakes.jpg";
import glutenFreeImg from "@/assets/gluten-free-brownies.jpg";
import miniBouquetImg from "@/assets/mini-bouquet.jpg";
import { fetchProducts } from "@/lib/api";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ReviewSection from "@/components/ReviewSection";
import { categories, getWhatsAppLink } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { Crown, Star, Truck, Phone, ChevronDown, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const categoryImagesMap: Record<string, string> = {
  "Cup Cakes": "/images/products/vanilla-cake.jpg",
  "Cakes": "/images/products/chocolate-cake.jpg",
  "Cake": "/images/products/chocolate-cake.jpg",
  "Bento Cakes": "/images/products/vanilla-cake.jpg",
  "Bento": "/images/products/vanilla-cake.jpg",
  "Brownies": "/images/products/chocolate-cake.jpg",
  "Brownie": "/images/products/chocolate-cake.jpg",
  "Custom Cakes": "/images/products/red-velvet-cake.jpg",
  "Custom": "/images/products/red-velvet-cake.jpg",
};

const displayCategoryMap: Record<string, string> = {
  "Cake": "Cakes",
  "Brownie": "Brownies",
  "Bento": "Bento Cakes",
  "Custom": "Custom Cakes",
  "Cup Cakes": "Cup Cakes"
};

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  image_url?: string;
  egg_type?: string;
}

export default function Index() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activePriceRange, setActivePriceRange] = useState("All");
  const [activeWeightFilter, setActiveWeightFilter] = useState("All");
  const location = useLocation();

  useEffect(() => {
    const getProducts = async () => {
      try {
        const data = await fetchProducts();
        setProducts(data);
      } catch (error) {
        console.error("Error fetching from Python backend:", error);
      } finally {
        setLoading(false);
      }
    };
    getProducts();
  }, []);

  useEffect(() => {
    if ((location.state as any)?.scrollToProducts) {
      setTimeout(() => {
        const el = document.getElementById("products");
        el?.scrollIntoView({ behavior: "smooth" });
      }, 500);
    }
  }, [location.state]);

  const filtered = products.filter((p) => {
    // 1. Search filter
    const matchesSearch =
      searchQuery === "" ||
      (p.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Category filter — map plural UI names to singular DB values
    let matchesCategory = false;
    if (activeCategory === "All") {
      matchesCategory = true;
    } else if (activeCategory === "Cakes" && p.category === "Cake") {
      matchesCategory = true;
    } else if (activeCategory === "Brownies" && p.category === "Brownie") {
      matchesCategory = true;
    } else if (activeCategory === "Bento Cakes" && p.category === "Bento") {
      matchesCategory = true;
    } else if (activeCategory === "Custom Cakes" && p.category === "Custom") {
      matchesCategory = true;
    } else if (p.category === activeCategory) {
      // fallback exact match
      matchesCategory = true;
    }

    // 3. Egg preference filter (removed as everything is eggless)
    const matchesEgg = true;

    // 4. Price filter — wider ranges to cover all categories
    const matchesPrice =
      activePriceRange === "All" ||
      (activePriceRange === "Under ₹300" && p.price < 300) ||
      (activePriceRange === "₹300 - ₹700" && p.price >= 300 && p.price <= 700) ||
      (activePriceRange === "Over ₹700" && p.price > 700);

    // 5. Weight/size filter — shows all if 'All', otherwise matches by size tag
    const matchesWeight =
      activeWeightFilter === "All" ||
      (p as any).weight === activeWeightFilter ||
      (p as any).weight === null ||
      (p as any).weight === undefined;

    return matchesSearch && matchesCategory && matchesEgg && matchesPrice && matchesWeight;
  });

  const grouped = filtered.reduce((acc, p) => {
    const displayCat = displayCategoryMap[p.category] || p.category;
    if (!acc[displayCat]) acc[displayCat] = [];
    acc[displayCat].push(p);
    return acc;
  }, {} as Record<string, Product[]>);

  // Sort categories based on the predefined order in 'categories' array
  const sortedCategories = Object.keys(grouped).sort((a, b) => {
    const indexA = categories.indexOf(a);
    const indexB = categories.indexOf(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar onSearch={setSearchQuery} searchQuery={searchQuery} />

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <img
          src={heroImg}
          alt="Royal Cake Paradise"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-0.5 bg-gold" />
            <Crown size={24} className="text-gold" />
            <div className="w-12 h-0.5 bg-gold" />
          </div>
          <h1 className="font-playfair text-5xl md:text-7xl font-bold text-white mb-4 leading-tight animate-fade-in">
            Royal Cake{" "}
            <span className="text-gold italic">Paradise</span>
          </h1>
          <p className="font-playfair italic text-rose-light text-xl md:text-2xl mb-3">
            "Freshly Baked with Love ❤️"
          </p>
          <p className="font-lato text-white/80 text-base mb-8">
            Premium handcrafted cakes • Kumbakonam • Cash on Delivery
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="gradient-rose text-white shadow-elegant font-lato px-8"
              onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
            >
              Explore Cakes
            </Button>
            <a
              href={getWhatsAppLink("Hi! I'd like to place an order from Royal Cake Paradise, Kumbakonam.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/20 font-lato px-8 gap-2 backdrop-blur-sm"
              >
                <MessageCircle size={18} />
                WhatsApp Order
              </Button>
            </a>
          </div>
          <div className="mt-12 animate-float">
            <ChevronDown size={28} className="text-white/60 mx-auto" />
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="bg-rose py-5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            {[
              { icon: <Crown size={20} />, text: "Premium Quality" },
              { icon: <Truck size={20} />, text: "Cash on Delivery" },
              { icon: <Phone size={20} />, text: "Call: 7305370248" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center justify-center gap-2 text-white font-lato font-medium">
                {icon}
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category & Advanced Filters */}
      <section className="sticky top-[88px] md:top-[72px] z-40 bg-background/95 backdrop-blur-md border-b border-border py-4 shadow-sm">
        <div className="container mx-auto px-4 space-y-4">
          {/* Main Categories */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "shrink-0 px-5 py-2 rounded-full text-sm font-lato font-bold transition-all border",
                  activeCategory === cat
                    ? "gradient-rose text-white border-rose shadow-elegant"
                    : "bg-background text-muted-foreground border-border hover:border-rose hover:text-rose"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Secondary Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Price Filter */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Budget</span>
              <div className="flex bg-muted p-1 rounded-xl border border-border/50">
                {["All", "Under ₹300", "₹300 - ₹700", "Over ₹700"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setActivePriceRange(opt)}
                    className={cn(
                      "flex-1 px-2 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap",
                      activePriceRange === opt
                        ? "bg-white text-rose shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Weight Filter (Visual Preference) */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 px-1">Sizes</span>
              <div className="flex bg-muted p-1 rounded-xl border border-border/50">
                {["All", "1/2kg", "1kg", "2kg"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setActiveWeightFilter(opt)}
                    className={cn(
                      "flex-1 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all",
                      activeWeightFilter === opt
                        ? "bg-white text-rose shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-muted rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="text-center py-20">
            <p className="font-playfair text-2xl text-muted-foreground">No cakes found 🎂</p>
            <p className="font-lato text-muted-foreground mt-2">Try a different search or category</p>
          </div>
        ) : (
          sortedCategories.map((category) => {
            const items = grouped[category];
            return (
              <div key={category} className="mb-14">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-card">
                    <img
                      src={categoryImagesMap[category] || "/placeholder.svg"}
                      alt={category}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-playfair text-2xl font-bold text-foreground">{category}</h2>
                    <p className="font-lato text-muted-foreground text-sm">{items.length} items</p>
                  </div>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Reviews */}
      <ReviewSection />

      {/* WhatsApp floating button */}
      <a
        href={getWhatsAppLink("Hi! I'd like to place an order from Royal Cake Paradise, Kumbakonam.")}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors animate-float"
        title="Order on WhatsApp"
      >
        <MessageCircle size={26} className="text-white" />
      </a>

      <Footer />
    </div>
  );
}
