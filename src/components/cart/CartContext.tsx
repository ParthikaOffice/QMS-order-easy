"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

// export CartItem; // Removed as it is not needed

type CartState = {
  [outletId: string]: CartItem[]; // Group items by outlet
};

type CartStore = {
  cart: CartState;
  addItem: (outletId: string, item: CartItem) => void;
  removeItem: (outletId: string, id: string) => void;
  updateQuantity: (outletId: string, id: string, quantity: number) => void;
  clearOutletCart: (outletId: string) => void;
  clearAllCarts: () => void;
};

const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cart: {},

      addItem: (outletId, item) => {
        set((state) => {
          const existingItems = state.cart[outletId] || [];
          const existingItem = existingItems.find((i) => i.id === item.id);

          return {
            cart: {
              ...state.cart,
              [outletId]: existingItem
                ? existingItems.map((i) =>
                    i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                  )
                : [...existingItems, item],
            },
          };
        });
      },

      removeItem: (outletId, id) => {
        set((state) => ({
          cart: {
            ...state.cart,
            [outletId]: state.cart[outletId]?.filter((i) => i.id !== id) || [],
          },
        }));
      },

      updateQuantity: (outletId, id, quantity) => {
        set((state) => ({
          cart: {
            ...state.cart,
            [outletId]:
              state.cart[outletId]?.map((i) =>
                i.id === id ? { ...i, quantity } : i
              ) || [],
          },
        }));
      },

      clearOutletCart: (outletId) => {
        set((state) => {
          const updatedCart = { ...state.cart };
          delete updatedCart[outletId];
          return { cart: updatedCart };
        });
      },

      clearAllCarts: () => set({ cart: {} }),
    }),
    { name: "cart-store" } // Saves to localStorage
  )
);

export default useCartStore;
// type CartItem = {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
//   image: string;
// };

// type CartState = {
//   [outletId: string]: CartItem[]; // Group items by outlet ID
// };

// "use client"
// import { createContext, useContext, useEffect, useReducer } from "react";

// type CartItem = {
//   id: string;
//   name: string;
//   price: number;
//   quantity: number;
//   image: string;
// };

// type CartState = {
//   items: CartItem[];
// };

// type CartAction =
//   | { type: "ADD_ITEM"; payload: CartItem }
//   | { type: "REMOVE_ITEM"; payload: string }
//   | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } };

// const CartContext = createContext<{ state: CartState; dispatch: React.Dispatch<CartAction> } | undefined>(undefined);

// const cartReducer = (state: CartState, action: CartAction): CartState => {
//   switch (action.type) {
//     case "ADD_ITEM":
//       const existingItem = state.items.find((item) => item.id === action.payload.id);
//       if (existingItem) {
//         return {
//           ...state,
//           items: state.items.map((item) =>
//             item.id === action.payload.id ? { ...item, quantity: item.quantity + 1 } : item
//           ),
//         };
//       }
//       return { ...state, items: [...state.items, action.payload] };

//     case "REMOVE_ITEM":
//       return {
//         ...state,
//         items: state.items.filter((item) => item.id !== action.payload),
//       };

//     case "UPDATE_QUANTITY":
//       return {
//         ...state,
//         items: state.items.map((item) =>
//           item.id === action.payload.id ? { ...item, quantity: action.payload.quantity } : item
//         ),
//       };

//     default:
//       return state;
//   }
// };

// export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   // Load cart from localStorage
//   const savedCart = typeof window !== "undefined" ? localStorage.getItem("cart") : null;
//   const initialCartState: CartState = savedCart ? JSON.parse(savedCart) : { items: [] };

//   const [state, dispatch] = useReducer(cartReducer, initialCartState);

//   // Save cart to localStorage whenever state changes
//   useEffect(() => {
//     localStorage.setItem("cart", JSON.stringify(state));
//   }, [state]);

//   return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>;
// };

// export const useCart = () => {
//   const context = useContext(CartContext);
//   if (!context) {
//     throw new Error("useCart must be used within a CartProvider");
//   }
//   return context;
// };
