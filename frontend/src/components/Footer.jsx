export default function Footer() {
    const currentYear = new Date().getFullYear();
        // Изменяем текст на более подходящий для цветочного магазина
        return <footer className="footer-block">FlowerShop. ©{currentYear} Все права защищены.</footer>;
}
