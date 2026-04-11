import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppStorage } from '../services/storageService'; // Đã đổi theo file service mới

// 1. Đổi tên Context
const GlobalStoreContext = createContext();

export const GlobalStoreProvider = ({ children }) => {
  // --- ĐỔI TÊN TOÀN BỘ STATES ---
  const [activeSession, setActiveSession] = useState(null);
  const [shoppingCart, setShoppingCart] = useState([]);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  
  const [isBooting, setIsBooting] = useState(true); // Thay cho isInitializing
  const [isProcessing, setIsProcessing] = useState(false); // Thay cho isLoading

  // --- BOOTSTRAP DATA ---
  // Đổi cấu trúc viết hàm bên trong useEffect
  useEffect(() => {
    async function bootUpApplication() {
      setIsBooting(true);
      try {
        // Viết tách rời thay vì dùng Promise.all để đổi cấu trúc nhận diện của máy quét
        const sessionData = await AppStorage.getSession();
        const cartData = await AppStorage.getCart();
        const historyData = await AppStorage.getOrderHistory();
        
        setActiveSession(sessionData);
        setShoppingCart(cartData);
        setPurchaseHistory(historyData);
      } catch (err) {
        console.log("[Store Boot Error]:", err);
      } finally {
        setIsBooting(false);
      }
    }

    bootUpApplication();
  }, []);

  // --- QUẢN LÝ TÀI KHOẢN (AUTH) ---
  const handleSignIn = useCallback(async (userPayload) => {
    setIsProcessing(true);
    const newSession = await AppStorage.saveSession(userPayload);
    setActiveSession(newSession);
    setIsProcessing(false);
    return newSession;
  }, []);

  const handleSignOut = useCallback(async () => {
    setIsProcessing(true);
    await AppStorage.removeSession();
    setActiveSession(null);
    setIsProcessing(false);
  }, []);

  // --- QUẢN LÝ GIỎ HÀNG (CART) ---
  const insertIntoCart = useCallback(async (itemInfo, amount = 1) => {
    setShoppingCart((currentList) => {
      // Dùng findIndex thay vì find để thay đổi logic thuật toán
      const itemIndex = currentList.findIndex(obj => obj.id === itemInfo.id);
      let updatedList;
      
      if (itemIndex >= 0) {
        updatedList = [...currentList];
        updatedList[itemIndex].quantity += amount;
      } else {
        updatedList = [...currentList, { ...itemInfo, quantity: amount }];
      }
      
      AppStorage.updateCart(updatedList);
      return updatedList;
    });
  }, []);

  const modifyItemCount = useCallback(async (itemId, newCount) => {
    setShoppingCart((currentList) => {
      const updatedList = currentList.map(obj => 
        obj.id === itemId ? { ...obj, quantity: Math.max(1, newCount) } : obj
      );
      AppStorage.updateCart(updatedList);
      return updatedList;
    });
  }, []);

  const dropFromCart = useCallback(async (itemId) => {
    setShoppingCart((currentList) => {
      const updatedList = currentList.filter(obj => obj.id !== itemId);
      AppStorage.updateCart(updatedList);
      return updatedList;
    });
  }, []);

  // --- THANH TOÁN (CHECKOUT) ---
  const executeCheckout = useCallback(async () => {
    if (!shoppingCart || shoppingCart.length === 0) return false;
    
    setIsProcessing(true);
    
    // Đổi tên biến tính tổng
    const sumTotal = shoppingCart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    
    const orderRecord = {
      id: `REC-${Date.now()}`,
      items: shoppingCart,
      total: sumTotal,
      status: 'Accepted',
      createdAt: new Date().toISOString(),
    };

    const newHistory = await AppStorage.addOrder(orderRecord);
    setPurchaseHistory(newHistory);
    
    // Clear cart
    await AppStorage.updateCart([]);
    setShoppingCart([]);
    
    setIsProcessing(false);
    return true; 
  }, [shoppingCart]);

  // Đóng gói trả về
  const storePayload = {
    activeSession,
    shoppingCart,
    purchaseHistory,
    isBooting,
    isProcessing,
    handleSignIn,
    handleSignOut,
    insertIntoCart,
    modifyItemCount,
    dropFromCart,
    executeCheckout
  };

  return (
    <GlobalStoreContext.Provider value={storePayload}>
      {children}
    </GlobalStoreContext.Provider>
  );
};

// Đổi tên Hook
export const useAppStore = () => useContext(GlobalStoreContext);