import cupcakesImg from "@/assets/cupcakes.jpg";
import dreamCakesImg from "@/assets/dream-cakes.jpg";
import bentoCakesImg from "@/assets/bento-cakes.jpg";
import customizeCakesImg from "@/assets/customize-cakes.jpg";
import browniesImg from "@/assets/brownies.jpg";
import teaCakesImg from "@/assets/tea-cakes.jpg";
import glutenFreeBrowniesImg from "@/assets/gluten-free-brownies.jpg";
import miniBouquetImg from "@/assets/mini-bouquet.jpg";

export const categoryImages: Record<string, string> = {
  "Cup Cakes": cupcakesImg,
  "Cake": dreamCakesImg,
  "Cakes": dreamCakesImg,
  "Dream Cakes": dreamCakesImg,
  "Bento": bentoCakesImg,
  "Bento Cakes": bentoCakesImg,
  "Custom": customizeCakesImg,
  "Customize Cakes": customizeCakesImg,
  "Brownie": browniesImg,
  "Brownies": browniesImg,
  "Tea Cakes": teaCakesImg,
  "Gluten Free Brownies": glutenFreeBrowniesImg,
  "Mini Bouquet": miniBouquetImg,
};

export const categories = [
  "All",
  "Cakes",
  "Brownies",
  "Bento Cakes",
  "Custom Cakes"
];

export const WHATSAPP_NUMBER = "917305370248";

export function getWhatsAppLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
