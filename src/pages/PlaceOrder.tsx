import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createOrder } from "@/lib/api";

export default function PlaceOrder() {
  const { cart, cartTotal, clearCart } = useStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    selectedWeight: "1/2kg",
    paymentMethod: "Cash on Delivery",
    eggPreference: "Without Egg" as "With Egg" | "Without Egg",
    notes: "",
  });

  if (cart.length === 0) {
    navigate("/");
    return null;
  }

  // Weight Multiplier Logic
  const getWeightMultiplier = (weight: string) => {
    switch (weight) {
      case "1/2kg": return 1.0;
      case "1kg": return 2.0;
      case "2kg": return 4.0;
      default: return 1.0;
    }
  };

  const multiplier = getWeightMultiplier(form.selectedWeight);

  // Calculate total based on user's new rules
  const finalTotal = cart.reduce((acc, item) => {
    // If it's a Cup Cake, only count quantity (no weight multiplier)
    if (item.category === "Cup Cakes") {
      return acc + (item.price * item.quantity);
    }
    // For all other cakes, bento, brownies, customize - apply weight multiplier
    return acc + (item.price * item.quantity * multiplier);
  }, 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) {
      toast.error("Please fill in all required fields (Name, Phone, Address)");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    setLoading(true);

    try {
      const orderData = {
        customerName: form.name,
        phone: form.phone,
        address: form.address,
        totalAmount: finalTotal,
        items: cart.map(item => ({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
          weight: form.selectedWeight
        })),
        eggPreference: form.eggPreference,
        paymentMethod: form.paymentMethod,
        notes: `Weight: ${form.selectedWeight}. ${form.notes}`
      };

      // Still try to save to backend
      try {
        await createOrder(orderData);
      } catch (err) {
        console.warn("Backend save failed, continuing to WhatsApp...");
      }

      // Construct WhatsApp Message
      const itemsList = cart.map(item => `• ${item.name} (${item.quantity}x) - ${item.eggPreference || "Without Egg"}`).join("\n");
      const message = `*New Order from Website* 🎂\n\n` +
        `*1. Name:* ${form.name}\n` +
        `*2. Items:*\n${itemsList}\n` +
        `*3. Weight:* ${form.selectedWeight}\n` +
        `*4. Address:* ${form.address}\n\n` +
        `*5. Cash Mode:* ${form.paymentMethod}\n` +
        `*6. WhatsApp Number:* ${form.phone}\n\n` +
        `*Total Amount:* ₹${finalTotal}\n` +
        `${form.notes ? `\n*Notes:* ${form.notes}` : ""}`;

      const whatsappURL = `https://wa.me/917305370248?text=${encodeURIComponent(message)}`;

      clearCart();
      toast.success("Redirecting to WhatsApp to complete your order...");

      // Delay for toast visibility
      setTimeout(() => {
        window.open(whatsappURL, "_blank");
        navigate("/order-confirmation", { state: { orderId: "WA-" + Date.now(), customerName: form.name, total: finalTotal } });
      }, 1500);

    } catch (err) {
      toast.error("Failed to place order. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <h1 className="font-playfair text-3xl font-bold text-foreground mb-8 text-center text-rose">Place Order</h1>

        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 shadow-elegant border border-rose/10 space-y-6">
          {/* 1. Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-bold uppercase tracking-wider text-rose">1. Name:</Label>
            <Input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Enter your full name" required className="bg-muted/50 border-rose/20 focus:border-rose h-12" />
          </div>

          {/* Phone (Added as its necessary for contact) */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-bold uppercase tracking-wider text-rose">Phone Number:</Label>
            <Input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="Enter 10-digit mobile number" required maxLength={10} className="bg-muted/50 border-rose/20 focus:border-rose h-12" />
          </div>

          {/* 2. Cake Name (Show from cart) */}
          <div className="space-y-2">
            <Label className="text-sm font-bold uppercase tracking-wider text-rose">2. Products in Order:</Label>
            <div className="bg-muted p-4 rounded-xl border border-border space-y-3">
              {cart.map(item => (
                <div key={`${item.id}-${item.eggPreference}`} className="flex items-center gap-4 border-b border-border/50 pb-3 last:border-0 last:pb-0">
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 shadow-sm border border-border">
                    <img src={item.image_url || "/placeholder.svg"} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-lato font-bold text-foreground flex items-center gap-2">
                      {item.name} {item.quantity > 1 ? `(x${item.quantity})` : ""}
                    </p>
                    <p className="text-[10px] text-muted-foreground font-semibold italic uppercase tracking-tighter">
                      Preference: {item.eggPreference || "Without Egg"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Kg (Tick box options) */}
          <div className="space-y-3">
            <Label className="text-sm font-bold uppercase tracking-wider text-rose">3. Weight (Kg):</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {["1/2kg", "1kg", "2kg"].map((w) => (
                <label key={w} className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition-all",
                  form.selectedWeight === w ? "bg-rose text-white border-rose shadow-md scale-105" : "bg-muted text-muted-foreground border-border hover:border-rose/50"
                )}>
                  <input
                    type="radio"
                    name="selectedWeight"
                    value={w}
                    checked={form.selectedWeight === w}
                    onChange={(e) => setForm({ ...form, selectedWeight: e.target.value })}
                    className="sr-only"
                  />
                  <span className="text-xs font-bold">{w}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 4. Address */}
          <div className="space-y-2">
            <Label htmlFor="address" className="text-sm font-bold uppercase tracking-wider text-rose">4. Address:</Label>
            <Textarea
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter full delivery address with landmark"
              required
              rows={3}
              className="bg-muted/50 border-rose/20 focus:border-rose min-h-[100px]"
            />
          </div>

          {/* 5. Cash Mode */}
          <div className="space-y-3">
            <Label className="text-sm font-bold uppercase tracking-wider text-rose">5. Cash Mode:</Label>
            <div className="flex gap-4">
              {["Cash on Delivery", "GPay"].map((method) => (
                <label key={method} className={cn(
                  "flex-1 flex flex-col items-center justify-center p-4 rounded-xl border cursor-pointer transition-all",
                  form.paymentMethod === method ? "bg-rose text-white border-rose shadow-md" : "bg-muted text-muted-foreground border-border hover:border-rose/50"
                )}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={form.paymentMethod === method}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="sr-only"
                  />
                  <span className="text-sm font-bold">{method}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-rose/10">
            <div className="flex justify-between items-center mb-6">
              <span className="font-playfair text-xl font-bold">Payable Amount:</span>
              <span className="font-playfair text-3xl font-black text-rose">₹{finalTotal}</span>
            </div>
            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className="w-full h-14 text-lg gradient-rose text-white shadow-elegant rounded-xl font-bold uppercase tracking-widest hover:scale-[1.01] active:scale-[0.99] transition-all"
            >
              {loading ? "Ordering..." : "Confirm & Send Order"}
            </Button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
