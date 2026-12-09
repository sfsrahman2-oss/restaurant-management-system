import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], item_count: 0, total: "0.00" });
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    if (user?.role !== "customer") {
      setCart({ items: [], item_count: 0, total: "0.00" });
      setLoaded(true);
      return;
    }
    try {
      const { data } = await api.get("/cart/");
      setCart(data);
    } catch {
      /* ignore */
    } finally {
      setLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addToCart = async (foodId, quantity = 1) => {
    const { data } = await api.post("/cart/", { food_id: foodId, quantity });
    setCart(data);
  };
  const updateQty = async (itemId, quantity) => {
    const { data } = await api.patch(`/cart/items/${itemId}/`, { quantity });
    setCart(data);
  };
  const removeItem = async (itemId) => {
    const { data } = await api.delete(`/cart/items/${itemId}/`);
    setCart(data);
  };
  const clearCart = async () => {
    const { data } = await api.delete("/cart/");
    setCart(data);
  };

  return (
    <CartContext.Provider value={{ cart, loaded, refresh, addToCart, updateQty, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
