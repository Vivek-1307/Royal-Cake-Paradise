import { Crown, Phone, MapPin, Heart, Instagram, Youtube, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { getWhatsAppLink } from "@/lib/products";

export default function Footer() {
  return (
    <footer className="bg-foreground text-primary-foreground mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full gradient-rose flex items-center justify-center">
                <Crown size={18} className="text-white" />
              </div>
              <div>
                <h2 className="font-playfair font-bold text-lg">Royal Cake Paradise</h2>
                <p className="text-xs text-white/60 font-lato">Kumbakonam</p>
              </div>
            </div>
            <p className="font-playfair italic text-rose-light text-sm mb-4">
              "Freshly Baked with Love ❤️"
            </p>
            <p className="text-white/70 text-sm font-lato">
              Premium handcrafted cakes made with the finest ingredients, 
              delivered fresh to your doorstep.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-playfair font-semibold text-gold mb-4">Quick Links</h3>
            <ul className="space-y-2 font-lato text-sm">
              <li><Link to="/" className="text-white/70 hover:text-rose-light transition-colors">Home</Link></li>
              <li><Link to="/about" className="text-white/70 hover:text-rose-light transition-colors">About</Link></li>
              <li><Link to="/cart" className="text-white/70 hover:text-rose-light transition-colors">Cart</Link></li>
              <li><Link to="/favourites" className="text-white/70 hover:text-rose-light transition-colors">Favourites</Link></li>
              <li>
                <a
                  href={getWhatsAppLink("Hi! I'd like to place an order from Royal Cake Paradise.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-rose-light transition-colors"
                >
                  WhatsApp Order
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-playfair font-semibold text-gold mb-4">Contact Us</h3>
            <div className="space-y-3 font-lato text-sm">
              <div className="flex items-center gap-2 text-white/70">
                <Phone size={14} className="text-rose-light shrink-0" />
                <a href="tel:7305370248" className="hover:text-rose-light transition-colors">
                  7305370248
                </a>
              </div>
              <div className="flex items-start gap-2 text-white/70">
                <MapPin size={14} className="text-rose-light shrink-0 mt-0.5" />
                <span>Kumbakonam, Tamil Nadu</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <Heart size={14} className="text-rose-light shrink-0" />
                <span>Cash on Delivery Available</span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="flex items-center justify-center gap-4 mt-8 mb-4">
          <a href={getWhatsAppLink("Hi! I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-green-500 transition-colors" title="WhatsApp">
            <MessageCircle size={18} className="text-white" />
          </a>
          <a href="https://www.instagram.com/royal_cake_paradise?igsh=c2Zpc3N0M2xmb2pz" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-pink-500 transition-colors" title="Instagram">
            <Instagram size={18} className="text-white" />
          </a>
          <a href="https://m.youtube.com/%40royalcakeparadise?si=EQ0p2uQtkewBCG8w&fbclid=PAb21jcAQCbAhleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAaeXJAIY_mDPfrRSQpFBFwOjNFuyd_JXHPIM9dHyW50SSVRUvvnHjfsqtN-I9w_aem_K0jXtoT2vtD_qmnw-ED1Yg" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-red-500 transition-colors" title="YouTube">
            <Youtube size={18} className="text-white" />
          </a>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/50 text-xs font-lato">
            © {new Date().getFullYear()} Royal Cake Paradise. All rights reserved.
          </p>
          <p className="text-white/50 text-xs font-lato">
            Made with ❤️ in Kumbakonam
          </p>
        </div>
      </div>
    </footer>
  );
}
