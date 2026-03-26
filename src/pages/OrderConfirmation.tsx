import { useLocation, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle, Crown, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWhatsAppLink } from "@/lib/products";

export default function OrderConfirmation() {
  const location = useLocation();
  const { orderId, customerName, total } = location.state || {};

  const whatsappMsg = `Hi! I just placed an order on Royal Cake Paradise website.\nOrder ID: ${orderId}\nName: ${customerName}\nTotal: ₹${total}\nPayment: Cash on Delivery`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 max-w-lg text-center">
        <div className="bg-card rounded-3xl p-10 shadow-elegant border border-border/50">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Crown size={18} className="text-gold" />
            <span className="font-playfair text-gold text-sm font-medium">Royal Cake Paradise</span>
          </div>
          <h1 className="font-playfair text-3xl font-bold text-foreground mb-3">
            Order Confirmed! 🎂
          </h1>
          <p className="font-lato text-muted-foreground mb-2">
            Thank you, <strong>{customerName}</strong>! Your order has been placed successfully.
          </p>
          {orderId && (
            <p className="font-lato text-xs text-muted-foreground mb-4">
              Order ID: <code className="bg-muted px-2 py-0.5 rounded text-foreground">{orderId.slice(0, 8).toUpperCase()}</code>
            </p>
          )}
          <div className="bg-blush rounded-2xl p-4 mb-6">
            <p className="font-playfair text-rose font-semibold text-lg">₹{total}</p>
            <p className="font-lato text-sm text-muted-foreground">Cash on Delivery</p>
          </div>
          <p className="font-lato text-sm text-muted-foreground mb-6">
            Our team will contact you at your provided phone number to confirm the order. 
            You can also reach us at <a href="tel:7305370248" className="text-rose font-medium">7305370248</a>.
          </p>
          <div className="flex flex-col gap-3">
            <a href={getWhatsAppLink(whatsappMsg)} target="_blank" rel="noopener noreferrer">
              <Button className="w-full bg-green-500 hover:bg-green-600 text-white font-lato gap-2">
                <MessageCircle size={16} />
                Confirm on WhatsApp
              </Button>
            </a>
            <Button asChild variant="outline" className="w-full font-lato">
              <Link to="/">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
