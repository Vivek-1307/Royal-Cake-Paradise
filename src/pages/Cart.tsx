import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useStore } from "@/lib/store";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { getWhatsAppLink } from "@/lib/products";
import { cn } from "@/lib/utils";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useStore();
  const navigate = useNavigate();
  const total = cartTotal();

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <ShoppingBag size={64} className="text-muted mx-auto mb-4" />
          <h2 className="font-playfair text-3xl font-bold text-foreground mb-3">Your cart is empty</h2>
          <p className="font-lato text-muted-foreground mb-6">Add some delicious cakes to get started!</p>
          <Button asChild className="gradient-rose text-white shadow-elegant font-lato">
            <Link to="/">Browse Cakes</Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const whatsappMessage = `Hi! I'd like to order from Royal Cake Paradise, Kumbakonam:\n\n${cart.map(item => `• ${item.name} x${item.quantity} = ₹${item.price * item.quantity}`).join("\n")}\n\nTotal: ₹${total}\n\nCash on Delivery`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <h1 className="font-playfair text-3xl font-bold text-foreground mb-8">
          Your Cart 🛒
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.id}-${item.eggPreference}`}
                className="bg-card rounded-2xl p-4 shadow-card border border-border/50 flex gap-4 items-center"
              >
                <img
                  src={item.image_url || "/placeholder.svg"}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-playfair font-semibold text-foreground text-sm leading-snug">
                    {item.name}
                  </h3>
                  <div className="flex flex-wrap gap-2 items-center mt-1">
                    <p className="font-lato text-muted-foreground text-xs">{item.category}</p>
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[8px] font-bold uppercase",
                      item.eggPreference === "With Egg" ? "bg-rose/10 text-rose" : "bg-green-100 text-green-700"
                    )}>
                      {item.eggPreference || "Without Egg"}
                    </span>
                  </div>
                  <p className="font-playfair text-rose font-bold text-base mt-1">₹{item.price}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => updateQuantity(item.id, item.eggPreference, item.quantity - 1)}
                    className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-blush transition-colors"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="font-lato font-bold text-sm w-6 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.eggPreference, item.quantity + 1)}
                    className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-blush transition-colors"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-playfair font-bold text-foreground text-sm">₹{item.price * item.quantity}</p>
                  <button
                    onClick={() => removeFromCart(item.id, item.eggPreference)}
                    className="mt-1 text-destructive hover:opacity-70 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl p-6 shadow-elegant border border-border/50 sticky top-32">
              <h2 className="font-playfair text-xl font-semibold mb-5">Order Summary</h2>
              <div className="space-y-3 mb-5">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.eggPreference}`} className="flex justify-between font-lato text-sm">
                    <span className="text-muted-foreground truncate mr-2">{item.name} × {item.quantity}</span>
                    <span className="font-semibold shrink-0">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-4 mb-5">
                <div className="flex justify-between font-playfair font-bold text-lg">
                  <span>Total</span>
                  <span className="text-rose">₹{total}</span>
                </div>
                <p className="font-lato text-xs text-muted-foreground mt-1">Cash on Delivery</p>
              </div>
              <Button
                className="w-full gradient-rose text-white shadow-elegant font-lato mb-3 gap-2"
                size="lg"
                onClick={() => navigate("/order")}
              >
                Proceed to Order
                <ArrowRight size={16} />
              </Button>
              <a
                href={getWhatsAppLink(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button
                  variant="outline"
                  className="w-full font-lato gap-2 border-green-500 text-green-600 hover:bg-green-50"
                >
                  <MessageCircle size={16} />
                  Order via WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
