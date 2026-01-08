
import FlowerCard from "./FlowerCard"; 


// Предполагаем, что Main принимает эти пропсы из App.js
export default function Main({ flowers, loading, error, cart, updateCart, user }) {
    // В Main не должно быть состояний data, loading, error, если они передаются из App.js.
    // Если же Main сам получает данные, раскомментируйте код ниже и удалите пропсы выше:
    /*
    const [flowers, setFlowers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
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
    */

    // ... (Функция handleConfirmOrder, если она осталась тут)
    // ...

    if (loading) return <main className="main-block"><p>Загрузка цветов...</p></main>;
    if (error) return <main className="main-block"><p>Ошибка загрузки: {error}</p></main>;
    if (flowers.length === 0) return <main className="main-block"><p>Цветы не найдены.</p></main>;


    return (
        <main className="main-block">
            {/* ... (любое меню или кнопки, которые у вас есть) ... */}

            <div className="main-block-list">
                {flowers.map((flower) => (
                    // !!! КЛЮЧЕВОЙ ШАГ: Используем FlowerCard вместо прямого рендеринга !!!
                    <FlowerCard
                        key={flower.idFlower}
                        flower={flower}             // Данные цветка
                        cart={cart}                 // Текущее состояние корзины
                        updateCart={updateCart}     // Функция обновления корзины
                    />
                ))}
            </div>
            
            {/* Этот блок был убран в пользу CartSidebar, но если он есть, оставьте его */}
            {/* <div className="main-block-footer">
                 ... (Общая сумма и кнопка "Оформить заказ") ...
            </div>
            */}
        </main>
    );
}