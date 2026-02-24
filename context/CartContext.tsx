/**
 * PharmaShop Cart Context
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, Product, Cart } from '@/types';

interface CartContextType {
    cart: Cart;
    itemCount: number;
    addToCart: (product: Product, quantity?: number) => void;
    removeFromCart: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    isInCart: (productId: string) => boolean;
    getItemQuantity: (productId: string) => number;
    setDeliveryFee: (fee: number) => void;
    setDiscount: (discount: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = '@pharma_shop_cart';
const DEFAULT_DELIVERY_FEE = 5.00;

const initialCart: Cart = {
    items: [],
    subtotal: 0,
    deliveryFee: DEFAULT_DELIVERY_FEE,
    discount: 0,
    total: 0,
};

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<Cart>(initialCart);

    // Load cart from storage on mount
    useEffect(() => {
        loadCart();
    }, []);

    // Recalculate totals whenever items change
    useEffect(() => {
        const subtotal = cart.items.reduce((sum, item) => {
            const price = item.product.discountPrice || item.product.price;
            return sum + (price * item.quantity);
        }, 0);

        const total = subtotal + cart.deliveryFee - cart.discount;

        setCart(prev => ({
            ...prev,
            subtotal,
            total: Math.max(0, total),
        }));
    }, [cart.items, cart.deliveryFee, cart.discount]);

    // Save cart whenever it changes
    useEffect(() => {
        saveCart();
    }, [cart]);

    const loadCart = async () => {
        try {
            const savedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
            if (savedCart) {
                setCart(JSON.parse(savedCart));
            }
        } catch (error) {
            console.error('Failed to load cart:', error);
        }
    };

    const saveCart = async () => {
        try {
            await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch (error) {
            console.error('Failed to save cart:', error);
        }
    };

    const addToCart = (product: Product, quantity: number = 1) => {
        setCart(prev => {
            const existingIndex = prev.items.findIndex(
                item => item.product.id === product.id
            );

            if (existingIndex >= 0) {
                // Update quantity of existing item
                const updatedItems = [...prev.items];
                updatedItems[existingIndex] = {
                    ...updatedItems[existingIndex],
                    quantity: updatedItems[existingIndex].quantity + quantity,
                };
                return { ...prev, items: updatedItems };
            } else {
                // Add new item
                return {
                    ...prev,
                    items: [...prev.items, { product, quantity }],
                };
            }
        });
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => ({
            ...prev,
            items: prev.items.filter(item => item.product.id !== productId),
        }));
    };

    const updateQuantity = (productId: string, quantity: number) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        setCart(prev => ({
            ...prev,
            items: prev.items.map(item =>
                item.product.id === productId
                    ? { ...item, quantity }
                    : item
            ),
        }));
    };

    const clearCart = () => {
        setCart(initialCart);
    };

    const isInCart = (productId: string): boolean => {
        return cart.items.some(item => item.product.id === productId);
    };

    const getItemQuantity = (productId: string): number => {
        const item = cart.items.find(item => item.product.id === productId);
        return item ? item.quantity : 0;
    };

    const setDeliveryFee = (fee: number) => {
        setCart(prev => ({ ...prev, deliveryFee: fee }));
    };

    const setDiscount = (discount: number) => {
        setCart(prev => ({ ...prev, discount }));
    };

    const itemCount = cart.items.reduce((count, item) => count + item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                cart,
                itemCount,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                isInCart,
                getItemQuantity,
                setDeliveryFee,
                setDiscount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}

export default CartContext;
