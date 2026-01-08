export default function Header({ cartCount, toggleCart, user, toggleAuth, handleLogout }) {
    
    const iconSize = '30px'; 
    
    return (
        <header className="header-block">
            <div className="header-block-left-part">
                <img src="/images/logo.png" alt="Flower Logo" /> 
            </div>
            <div className="header-block-right-part">
                <span className="header-block-right-part-name" style={{ marginRight: '20px' }}>
                    Цветочный магазин
                </span>
                
                {/* Блок Корзины (теперь отображает количество типов товаров) */}
                {cartCount > 0 && (
                    <div 
                        className="header-block-cart-icon-container"
                        onClick={toggleCart} 
                        style={{ cursor: 'pointer', marginRight: '20px' }}
                    >
                        <img 
                            src="/images/bin.png" 
                            alt="Корзина" 
                            style={{ width: iconSize, height: iconSize, marginRight: '10px' }}
                        />
                        <span className="header-block-cart-count">
                            {cartCount} {/* Количество уникальных видов */}
                        </span>
                    </div>
                )}

                {/* Блок Аватара */}
                <div 
                    className="header-block-avatar-container"
                    onClick={user ? handleLogout : toggleAuth}
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                >
                    <img 
                        src="/images/avatar.png" 
                        alt="Пользователь" 
                        style={{ width: '40px', height: '40px' }}
                    />
                    <span className="header-block-right-part-name" style={{ marginLeft: '10px' }}>
                        {user ? user.name : 'Войти'}
                    </span>
                </div>
                
            </div>
        </header>
    );
}