import { create } from "zustand";

export type PizzaSize = "personal" | "L" | "XL";

export interface CartItem {
  /** Unique line-item id (e.g. `${name}-${size}-${toppings.join(",")}` or a uuid) */
  id: string;
  name: string;
  size: PizzaSize;
  toppings: string[];
  /** Unit price in ILS */
  price: number;
  qty: number;
}

interface CartState {
  items: CartItem[];
  /** M3: האם ה־Drawer של העגלה פתוח */
  isOpen: boolean;
  addItem: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  isOpen: false,

  addItem: (item) =>
    set((state) => {
      const qty = item.qty ?? 1;
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, qty: i.qty + qty } : i
          ),
        };
      }
      return { items: [...state.items, { ...item, qty }] };
    }),

  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

  updateQty: (id, qty) =>
    set((state) => ({
      items:
        qty <= 0
          ? state.items.filter((i) => i.id !== id)
          : state.items.map((i) => (i.id === id ? { ...i, qty } : i)),
    })),

  clearCart: () => set({ items: [] }),

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
}));

/** Total number of items in the cart (sum of quantities). */
export const selectCartCount = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.qty, 0);

/** Cart total in ILS. */
export const selectCartTotal = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.price * item.qty, 0);
