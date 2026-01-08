// frontend/src/components/FlowerCard.jsx

export default function FlowerCard({ flower, cart, updateCart }) {
    
    // --- 1. Логика определения пути к изображению ---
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
    
    const imagePath = getImagePath(flower.Name);

    // --- 2. Логика корзины (получение текущего количества) ---
    const cartItem = cart.find(item => item.idFlower === flower.idFlower);
    const quantity = cartItem ? cartItem.Quantity : 0; 
    
    // --- 3. Обработчики кнопок и ввода ---
    
    const handleAdd = () => {
        // Добавляем по 1 цветку
        updateCart(flower, quantity + 1); 
    };

    const handleRemove = () => {
        // Уменьшаем количество, минимум 0
        if (quantity > 0) {
            updateCart(flower, quantity - 1);
        }
    };
    
    const handleQuantityChange = (e) => {
        // Ручной ввод: вызываем updateCart с новым значением из input
        const value = e.target.value;
        // Проверяем на пустую строку, чтобы предотвратить ошибку NaN, если поле очистили
        const newQuantity = value === '' ? 0 : parseInt(value); 
        
        updateCart(flower, newQuantity);
    };


    // --- 4. Рендеринг (JSX) ---
    return (
        <div className="flower-card">
            
            <div className="card-image-container">
                <img 
                    src={imagePath} 
                    alt={flower.Name} 
                    className="flower-image" 
                    onError={(e) => { 
                        e.target.onerror = null; 
                        e.target.src="/images/default.png"; 
                    }}
                />
            </div>
            
            <div className="card-header">
                <h3>{flower.Name}</h3>
            </div>
            
            <div className="card-details">
                <p>Цена: <strong>{flower.Price} руб.</strong></p>
            </div>

            {/* !!! НОВЫЙ БЛОК: Кнопки +/- и поле ввода !!! */}
            <div className="cart-controls mixed-controls">
                <button 
                    onClick={handleRemove} 
                    className="control-button remove"
                    disabled={quantity === 0}
                >
                    -
                </button>
                
                <input
                    id={`quantity-${flower.idFlower}`}
                    type="number"
                    min="0" // Количество не может быть отрицательным
                    value={quantity === 0 ? '' : quantity} // Показываем пусто, если 0, чтобы пользователь мог начать ввод
                    onChange={handleQuantityChange}
                    className="quantity-input-mixed"
                    placeholder="0"
                />

                <button 
                    onClick={handleAdd} 
                    className="control-button add"
                >
                    +
                </button>
            </div>
            
        </div>
    );
}