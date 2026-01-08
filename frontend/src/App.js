import { useState, useEffect } from 'react';
import { fetchAllFlowers } from './requests'; 
import Footer from "./components/Footer";
import Main from "./components/Main";
import Header from "./components/Header";
import CartSidebar from "./components/CartSidebar";
import AuthSidebar from "./components/AuthSidebar";

export default function App() {
    const [flowers, setFlowers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cart, setCart] = useState([]); 
    const [isCartOpen, setIsCartOpen] = useState(false); 
    
    const [user, setUser] = useState(null); 
    const [isAuthOpen, setIsAuthOpen] = useState(false); 

    useEffect(() => {
        fetchAllFlowers()
            .then(data => {
                setFlowers(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    const updateCart = (flower, quantity) => {
        if (!flower) { 
            setCart([]);
            return;
        }

        // Убедимся, что количество всегда целое число и не отрицательное
        const newQuantity = Math.max(0, parseInt(quantity) || 0);

        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.idFlower === flower.idFlower);

            if (newQuantity === 0) { // Удаляем, если количество 0
                return prevCart.filter(item => item.idFlower !== flower.idFlower);
            }

            if (existingItem) {
                // Обновляем количество, если товар уже есть
                return prevCart.map(item =>
                    item.idFlower === flower.idFlower ? { ...item, Quantity: newQuantity } : item
                );
            } else {
                // Добавляем новый товар
                return [...prevCart, { idFlower: flower.idFlower, Quantity: newQuantity }];
            }
        });
    };
    
    const toggleCart = () => {
        setIsCartOpen(prev => !prev);
        if (isAuthOpen) setIsAuthOpen(false);
    };

    const toggleAuth = () => {
        setIsAuthOpen(prev => !prev);
        if (isCartOpen) setIsCartOpen(false);
    };
    
    const handleLogout = () => {
        setUser(null);
        setCart([]); 
        alert("Вы вышли из системы.");
    };

    // !!! НОВАЯ ЛОГИКА: Счётчик по типу (уникальные товары) !!!
    const uniqueItemCount = cart.length; 

    return (
        <>
            <Header 
                cartCount={uniqueItemCount} // Передаем количество уникальных типов товаров
                toggleCart={toggleCart} 
                user={user}
                toggleAuth={toggleAuth}
                handleLogout={handleLogout}
            />
            
            <Main 
                flowers={flowers} 
                loading={loading} 
                error={error} 
                cart={cart} 
                updateCart={updateCart} 
                user={user}
            />
            
            <Footer />
            
            <CartSidebar 
                flowers={flowers}
                cart={cart}
                updateCart={updateCart}
                isCartOpen={isCartOpen}
                toggleCart={toggleCart}
                user={user}
            />

            <AuthSidebar
                isAuthOpen={isAuthOpen}
                toggleAuth={toggleAuth}
                setUser={setUser}
            />
        </>
    );
}