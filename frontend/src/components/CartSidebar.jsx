import { confirmOrder } from "../requests"; 
import { useState } from "react"; 

// --- ВАЖНО: Функция getImagePath скопирована из FlowerCard.jsx ---
const getImagePath = (flowerName) => {
    const name = flowerName.toLowerCase();
    
    if (name.includes("гербер")) return "/images/gerbera.jpg"; 
    if (name.includes("тюльпан")) return "/images/tulpani.jpg"; 
    if (name.includes("роз")) return "/images/rozi.jpg";
    if (name.includes("пион")) return "/images/pioni.jpg";
    if (name.includes("ромашк")) return "/images/romashka.jpg";
    if (name.includes("хризантем")) return "/images/hrizantema.jpg";
    if (name.includes("гипсофил")) return "/images/gipsofili.jpg";
    if (name.includes("сирень")) return "/images/siren.jpg";
    if (name.includes("ранункулюс")) return "/images/ranunkulus.jpg";
    
    return "/images/default.png";
};
// ------------------------------------------------------------------

export default function CartSidebar({ flowers, cart, isCartOpen, toggleCart, updateCart, user }) {
    const [isOrdering, setIsOrdering] = useState(false); 

    const cartDetails = cart.map(item => {
        const flowerDetails = flowers.find(f => f.idFlower === item.idFlower);
        const price = flowerDetails ? flowerDetails.Price : 0;
        const name = flowerDetails ? flowerDetails.Name : 'Неизвестный цветок';
        const itemSum = price * item.Quantity;
        return { ...item, Name: name, Price: price, itemSum: itemSum };
    });

    const totalSum = cartDetails.reduce((sum, item) => sum + item.itemSum, 0);

    // Функция-обертка для вызова updateCart из App.js
    const handleItemUpdate = (item, newQuantity) => {
        // Передаем объект с idFlower и новым количеством
        updateCart({ idFlower: item.idFlower }, newQuantity);
    };

    const handleConfirmOrder = async () => {
        setIsOrdering(true);
        if (!user) {
            alert("Пожалуйста, войдите в систему или зарегистрируйтесь для оформления заказа.");
            setIsOrdering(false);
            return;
        }
        if (cart.length === 0) {
            alert("Корзина пуста. Пожалуйста, выберите цветы.");
            setIsOrdering(false);
            return;
        }

        const itemsToSend = cart.map(item => ({ 
            idFlower: item.idFlower, 
            Quantity: item.Quantity 
        }));
        
        const client_id = user.id;

        try {
            await confirmOrder(client_id, itemsToSend); 
            
            // Сброс корзины через updateCart(null, 0)
            updateCart(null, 0); 
            toggleCart();
            alert("Заказ успешно оформлен!");
            
        } catch (err) {
            // Ошибка уже выведена в alert в requests.js
        } finally {
            setIsOrdering(false);
        }
    };

    return (
        <div className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <h2>Ваша Корзина</h2>
                <button className="close-btn" onClick={toggleCart}>
                    &times;
                </button>
            </div>
            
            <div className="sidebar-content">
                {cartDetails.length === 0 ? (
                    <p style={{ textAlign: 'center', marginTop: '20px' }}>Корзина пуста.</p>
                ) : (
                    <ul className="cart-list">
                        {cartDetails.map(item => (
                            <li key={item.idFlower} className="cart-item">
                                
                                {/* 3. Кликабельная картинка для быстрого удаления */}
                                <img 
                                    src="/images/bin_2.png" 
                                    alt="Удалить все"
                                    className="item-delete-icon" 
                                    onClick={() => handleItemUpdate(item, 0)} 
                                    title={`Удалить все ${item.Name} из корзины`}
                                />
                                <div className="item-details-container">
                                    <img 
                                        src={getImagePath(item.Name)}
                                        alt={item.Name}
                                        className="item-image-icon"
                                    />
                                    <div className="item-name">{item.Name}</div>
                                </div>

                                {/* 2. Контроллы +/- в корзине */}
                                <div className="cart-item-controls">
                                    <button 
                                        onClick={() => handleItemUpdate(item, item.Quantity - 1)} 
                                        className="control-button-mini remove"
                                        disabled={item.Quantity <= 1}
                                    >
                                        -
                                    </button>
                                    <span className="item-quantity">{item.Quantity}</span>
                                    <button 
                                        onClick={() => handleItemUpdate(item, item.Quantity + 1)} 
                                        className="control-button-mini add"
                                    >
                                        +
                                    </button>
                                </div>
                                
                                <div className="item-sum">
                                    {item.itemSum.toFixed(2)} руб.
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="sidebar-footer">
                <div className="total-sum">
                    Общая сумма: <strong>{totalSum.toFixed(2)} руб.</strong>
                </div>
                <button
                    className="filed-button confirm-button"
                    onClick={handleConfirmOrder}
                    disabled={cart.length === 0 || isOrdering || !user}
                    title={!user ? "Войдите, чтобы оформить заказ" : "Оформить заказ"}
                >
                    {isOrdering ? 'Оформление...' : 'Оформить заказ'}
                </button>
            </div>
        </div>
    );
}