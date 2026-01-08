import { useState } from "react";
import { authLogin, authRegister } from "../requests"; // НОВЫЕ ЗАПРОСЫ

// Вкладка ВХОД (Login)
function LoginTab({ onLoginSuccess, switchToRegister }) {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        
        try {
            const userData = await authLogin({ user_login: login, user_password: password });
            alert(userData.message);
            onLoginSuccess(userData); // Установить пользователя в App.js
        } catch (err) {
            // Если ошибка входа, перейти на вкладку регистрации
            if (err.message === 'Неверный логин или пароль.') {
                alert("Неверный логин или пароль. Переходим на регистрацию.");
                switchToRegister();
            } else {
                setError(err.message);
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="auth-form">
            <input 
                type="text" 
                placeholder="Логин" 
                value={login} 
                onChange={(e) => setLogin(e.target.value)} 
                required 
            />
            <input 
                type="password" 
                placeholder="Пароль" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
            />
            {error && <p className="error-message">{error}</p>}
            <button type="submit" className="filed-button">Войти</button>
        </form>
    );
}

// Вкладка РЕГИСТРАЦИЯ (Register)
function RegisterTab({ onRegisterSuccess }) {
    const [formData, setFormData] = useState({
        Name: '',
        Address: '',
        PhoneNumber: '',
        user_login: '',
        user_password: ''
    });
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            const userData = await authRegister(formData);
            alert(userData.message);
            onRegisterSuccess(userData); // Установить пользователя в App.js
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="auth-form">
            <input type="text" name="Name" placeholder="Имя" value={formData.Name} onChange={handleChange} required />
            <input type="text" name="Adress" placeholder="Адрес" value={formData.Adress} onChange={handleChange} required />
            <input type="text" name="PhoneNumber" placeholder="Номер телефона" value={formData.PhoneNumber} onChange={handleChange} required />
            <input type="text" name="user_login" placeholder="Логин" value={formData.user_login} onChange={handleChange} required />
            <input type="password" name="user_password" placeholder="Пароль" value={formData.user_password} onChange={handleChange} required />
            {error && <p className="error-message">{error}</p>}
            <button type="submit" className="filed-button">Зарегистрироваться</button>
        </form>
    );
}

// Основной компонент Sidebar
export default function AuthSidebar({ isAuthOpen, toggleAuth, setUser }) {
    const [activeTab, setActiveTab] = useState('login'); // login или register

    const handleLoginSuccess = (userData) => {
        setUser(userData); // Устанавливаем пользователя
        toggleAuth(); // Закрываем Sidebar
    };
    
    const handleRegisterSuccess = (userData) => {
        setUser(userData); // Устанавливаем пользователя
        toggleAuth(); // Закрываем Sidebar
    };
    
    const switchToRegister = () => setActiveTab('register');

return (
        <div className={`cart-sidebar ${isAuthOpen ? 'open' : ''} auth-sidebar`}>
            <div className="sidebar-header">
                <h2>{activeTab === 'login' ? 'Вход' : 'Регистрация'}</h2>
                <button className="close-btn" onClick={toggleAuth}>
                    &times;
                </button>
            </div>
            
            <div className="tab-buttons">
                <button 
                    className={activeTab === 'login' ? 'active' : ''}
                    onClick={() => setActiveTab('login')}
                >
                    Вход
                </button>
                <button 
                    className={activeTab === 'register' ? 'active' : ''}
                    onClick={() => setActiveTab('register')}
                >
                    Регистрация
                </button>
            </div>

            <div className="sidebar-content">
                {activeTab === 'login' ? (
                    <LoginTab 
                        onLoginSuccess={handleLoginSuccess}
                        switchToRegister={switchToRegister} 
                    />
                ) : (
                    <RegisterTab 
                        onRegisterSuccess={handleRegisterSuccess}
                    />
                )}
            </div>

        </div>
    );
}