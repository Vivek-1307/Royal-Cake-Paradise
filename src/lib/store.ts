import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  category: string;
  eggPreference?: "With Egg" | "Without Egg";
}

export interface FavouriteItem {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  category: string;
  description?: string;
  egg_type?: string;
}

interface StoreState {
  cart: CartItem[];
  favourites: FavouriteItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string, eggPreference?: string) => void;
  updateQuantity: (id: string, eggPreference: string | undefined, quantity: number) => void;
  clearCart: () => void;
  buyNow: (item: Omit<CartItem, "quantity">) => void;
  toggleFavourite: (item: FavouriteItem) => void;
  isFavourite: (id: string) => boolean;
  cartCount: () => number;
  cartTotal: () => number;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      favourites: [],

      addToCart: (item) => {
        set((state) => {
          const existing = state.cart.find(
            (c) => c.id === item.id && c.eggPreference === item.eggPreference
          );
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.id === item.id && c.eggPreference === item.eggPreference
                  ? { ...c, quantity: c.quantity + 1 }
                  : c
              ),
            };
          }
          return { cart: [...state.cart, { ...item, quantity: 1 }] };
        });
      },

      removeFromCart: (id, eggPreference) => {
        set((state) => ({
          cart: state.cart.filter((c) => !(c.id === id && c.eggPreference === eggPreference))
        }));
      },

      updateQuantity: (id, eggPreference, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(id, eggPreference);
          return;
        }
        set((state) => ({
          cart: state.cart.map((c) => (c.id === id && c.eggPreference === eggPreference ? { ...c, quantity } : c)),
        }));
      },

      clearCart: () => set({ cart: [] }),
      buyNow: (item) => set({ cart: [{ ...item, quantity: 1 }] }),

      toggleFavourite: (item) => {
        set((state) => {
          const exists = state.favourites.find((f) => f.id === item.id);
          if (exists) {
            return { favourites: state.favourites.filter((f) => f.id !== item.id) };
          }
          return { favourites: [...state.favourites, item] };
        });
      },

      isFavourite: (id) => get().favourites.some((f) => f.id === id),

      cartCount: () => get().cart.reduce((sum, c) => sum + c.quantity, 0),

      cartTotal: () =>
        get().cart.reduce((sum, c) => sum + c.price * c.quantity, 0),
    }),
    { name: "royal-cake-paradise" }
  )
);
