import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Heart, Search, Phone, Crown, Menu, X, UserCog } from "lucide-react";
import { useStore } from "@/lib/store";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface NavbarProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

export default function Navbar({ onSearch, searchQuery = "" }: NavbarProps) {
  const { cartCount, favourites } = useStore();
  const count = cartCount();
  const favCount = favourites.length;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch?.(e.target.value);
  };

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-card">
      {/* Top bar */}
      <div className="bg-rose text-primary-foreground py-1.5 px-4 text-center text-sm font-lato">
        <span className="flex items-center justify-center gap-2">
          <Phone size={14} />
          Call us: 7305370248 | Cash on Delivery Available | Kumbakonam
        </span>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-full gradient-rose flex items-center justify-center shadow-elegant">
              <Crown size={20} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-playfair font-bold text-lg leading-none text-foreground">
                Royal Cake Paradise
              </h1>
              <p className="text-xs text-muted-foreground font-lato">Kumbakonam</p>
            </div>
          </Link>

          {/* Search bar - desktop */}
          {onSearch && (
            <div className="hidden md:flex flex-1 max-w-md relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search cakes..."
                value={searchQuery}
                onChange={handleSearch}
                className="pl-9 bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
          )}

          {/* Nav links - desktop */}
          <nav className="hidden md:flex items-center gap-4">
            <Link to="/" className="font-lato text-sm font-medium text-foreground hover:text-rose transition-colors">
              Home
            </Link>
            <Link to="/about" className="font-lato text-sm font-medium text-foreground hover:text-rose transition-colors">
              About
            </Link>
            <Link to="/admin/login" className="p-2 rounded-xl text-muted-foreground hover:text-rose hover:bg-rose/10 transition-all" title="Admin Panel">
              <UserCog size={20} />
            </Link>
            <Link to="/favourites" className="relative">
              <Button variant="ghost" size="sm" className="gap-1.5 font-lato">
                <Heart size={18} className="text-rose" />
                Favourites
                {favCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center">
                    {favCount}
                  </span>
                )}
              </Button>
            </Link>
            <Link to="/cart" className="relative">
              <Button variant="ghost" size="sm" className="gap-1.5 font-lato">
                <ShoppingCart size={18} className="text-rose" />
                Cart
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center">
                    {count}
                  </span>
                )}
              </Button>
            </Link>
            <Button
              size="sm"
              className="gradient-rose text-primary-foreground shadow-elegant font-lato"
              onClick={() => {
                if (count > 0) {
                  navigate("/order");
                } else {
                  if (window.location.pathname === "/") {
                    const el = document.getElementById("products");
                    el?.scrollIntoView({ behavior: "smooth" });
                  } else {
                    navigate("/", { state: { scrollToProducts: true } });
                  }
                  toast.info("Please select a cake to order first! ✨");
                }
              }}
            >
              Order Now
            </Button>
          </nav>

          {/* Mobile icons */}
          <div className="flex md:hidden items-center gap-2">
            <Link to="/favourites" className="relative p-2">
              <Heart size={22} className="text-rose" />
              {favCount > 0 && (
                <span className="absolute top-0 right-0 bg-rose text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {favCount}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative p-2">
              <ShoppingCart size={22} className="text-rose" />
              {count > 0 && (
                <span className="absolute top-0 right-0 bg-rose text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>
            <button
              className="p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {onSearch && (
          <div className="md:hidden mt-3 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search cakes..."
              value={searchQuery}
              onChange={handleSearch}
              className="pl-9 bg-muted border-0"
            />
          </div>
        )}
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3 flex flex-col gap-2">
          <Link to="/" className="py-2 font-lato text-sm font-medium hover:text-rose" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          <Link to="/about" className="py-2 font-lato text-sm font-medium hover:text-rose" onClick={() => setMobileMenuOpen(false)}>About</Link>
          <Link to="/favourites" className="py-2 font-lato text-sm font-medium hover:text-rose" onClick={() => setMobileMenuOpen(false)}>❤️ Favourites</Link>
          <Link to="/cart" className="py-2 font-lato text-sm font-medium hover:text-rose" onClick={() => setMobileMenuOpen(false)}>🛒 Cart</Link>
          <Link to="/order" className="py-2 font-lato text-sm font-medium text-rose font-bold" onClick={() => setMobileMenuOpen(false)}>✨ Order Now</Link>
        </div>
      )}
    </header>
  );
}
