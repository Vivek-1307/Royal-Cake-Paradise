import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Crown, Phone, MapPin, Clock, Instagram, Youtube, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWhatsAppLink } from "@/lib/products";

const INSTAGRAM_URL = "https://www.instagram.com/royal_cake_paradise?igsh=c2Zpc3N0M2xmb2pz";
const YOUTUBE_URL = "https://m.youtube.com/%40royalcakeparadise?si=EQ0p2uQtkewBCG8w&fbclid=PAb21jcAQCbAhleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAaeXJAIY_mDPfrRSQpFBFwOjNFuyd_JXHPIM9dHyW50SSVRUvvnHjfsqtN-I9w_aem_K0jXtoT2vtD_qmnw-ED1Yg";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-12 h-0.5 bg-gold" />
            <Crown size={24} className="text-gold" />
            <div className="w-12 h-0.5 bg-gold" />
          </div>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-foreground mb-3">
            About <span className="text-rose italic">Us</span>
          </h1>
          <p className="font-playfair italic text-rose text-lg">"Freshly Baked with Love ❤️"</p>
        </div>

        {/* Owner & Story */}
        <div className="bg-card rounded-3xl p-8 shadow-elegant border border-border/50 mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full gradient-rose flex items-center justify-center shadow-elegant">
              <Crown size={24} className="text-white" />
            </div>
            <div>
              <h2 className="font-playfair text-2xl font-bold text-foreground">Hanitha Shree</h2>
              <p className="font-lato text-muted-foreground text-sm">Founder & Head Baker</p>
            </div>
          </div>
          <p className="font-lato text-muted-foreground leading-relaxed mb-4">
            Welcome to Royal Cake Paradise! Based in the heart of Kumbakonam, we specialize in crafting premium handmade cakes 
            with the finest ingredients. Every cake is baked fresh with love, ensuring the perfect taste for your celebrations — 
            be it birthdays, weddings, anniversaries, or any special occasion.
          </p>
          <p className="font-lato text-muted-foreground leading-relaxed">
            Our passion is to make every celebration sweeter and more memorable. With years of experience and a dedication to quality, 
            Royal Cake Paradise has become a trusted name in Kumbakonam for custom cakes and baked delights.
          </p>
        </div>

        {/* Contact & Social */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-card rounded-2xl p-6 shadow-card border border-border/50">
            <h3 className="font-playfair font-semibold text-lg mb-4 text-foreground">Contact Us</h3>
            <div className="space-y-4 font-lato text-sm">
              <a href="tel:7305370248" className="flex items-center gap-3 text-muted-foreground hover:text-rose transition-colors">
                <Phone size={18} className="text-rose shrink-0" /> 7305370248
              </a>
              <div className="flex items-start gap-3 text-muted-foreground">
                <MapPin size={18} className="text-rose shrink-0 mt-0.5" /> Kumbakonam, Tamil Nadu
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <Clock size={18} className="text-rose shrink-0" /> Open Daily: 9 AM - 9 PM
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-6 shadow-card border border-border/50">
            <h3 className="font-playfair font-semibold text-lg mb-4 text-foreground">Follow Us</h3>
            <div className="space-y-3">
              <a href={getWhatsAppLink("Hi! I'd like to know more about Royal Cake Paradise.")} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full justify-start gap-3 font-lato border-green-200 text-green-600 hover:bg-green-50">
                  <MessageCircle size={18} /> WhatsApp: 7305370248
                </Button>
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full justify-start gap-3 font-lato border-pink-200 text-pink-600 hover:bg-pink-50 mt-2">
                  <Instagram size={18} /> @royal_cake_paradise
                </Button>
              </a>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full justify-start gap-3 font-lato border-red-200 text-red-600 hover:bg-red-50 mt-2">
                  <Youtube size={18} /> Royal Cake Paradise
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Payment info */}
        <div className="bg-blush rounded-2xl p-6 text-center">
          <p className="font-playfair font-semibold text-rose text-lg mb-2">💰 Cash on Delivery Available</p>
          <p className="font-lato text-muted-foreground text-sm">We deliver fresh cakes across Kumbakonam. Order now and pay when you receive!</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
