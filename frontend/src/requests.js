const URL = "http://localhost:3001";

// =========================================================================
// 1. Запрос на получение всех цветов (Меню)
// =========================================================================
export const fetchAllFlowers = async () => {
  try {
    const response = await fetch(`${URL}/flowers`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Ошибка при получении списка цветов");
    }

    const data = await response.json();
    return data; 
  } catch (error) {
    console.error("Ошибка при загрузке цветов:", error.message);
    alert("Ошибка при загрузке цветов: " + error.message);
    throw error;
  }
};

// =========================================================================
// 2. Запрос на подтверждение и оформление заказа (Корзина)
// =========================================================================
/**
 * Оформляет заказ, создавая записи в таблицах order и orderlist.
 * @param {number} client_id - ID клиента из таблицы client.
 * @param {Array<Object>} items - Список товаров в корзине: [{ idFlower: 1, Quantity: 2 }, ...]
 */
export const confirmOrder = async (client_id, items) => {
  try {
    const dataToSend = { client_id, items };

    const response = await fetch(`${URL}/order/confirm`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToSend),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Ошибка при оформлении заказа");
    }

    const result = await response.json();
    
    // 3. Вывод номера телефона курьера
    alert(`Заказ #${result.order_id} на сумму ${result.total_sum} руб. успешно оформлен! 
    С Вами свяжется курьер по номеру: ${result.courier_phone}`);
    
    return result; 

  } catch (error) {
    console.error("Ошибка при оформлении заказа:", error.message);
    alert("Ошибка при оформлении заказа: " + error.message);
    throw error;
  }
};

// ... (остальные запросы)

// ---------- Запрос на ВХОД (LOGIN) ----------
export const authLogin = async (data) => {
    try {
        const response = await fetch(`${URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Ошибка при входе");
        }
        
        return result; // Возвращает {id, name, message}
    } catch (error) {
        console.error("Ошибка при входе:", error.message);
        throw error;
    }
};


// ---------- Запрос на РЕГИСТРАЦИЮ ----------
export const authRegister = async (data) => {
    try {
        const response = await fetch(`${URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Ошибка при регистрации");
        }
        
        return result; // Возвращает {id, name, message}
    } catch (error) {
        console.error("Ошибка при регистрации:", error.message);
        throw error;
    }
};
