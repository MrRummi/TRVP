const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());


const pool = mysql.createPool({
     host: 'localhost',
     user: 'root',
     password: 'root',
     database: 'flower',
     waitForConnections: true,
     connectionLimit: 10,
     queueLimit: 0
});


pool.getConnection()
     .then(connection => {
         console.log('Подключение к базе данных "flower" успешно!');
         connection.release();
     })
     .catch(err => {
         console.error('Ошибка подключения к базе данных:', err.message);
         console.error('Пожалуйста, убедитесь, что база данных "flower" запущена и существует.');
     });

app.get('/', (req, res) => {
     res.send('Сервер доставки цветов работает!');
});


app.get('/flowers', async (req, res) => {
    try {
         const [rows] = await pool.query('SELECT idFlower, Name, Quantity, Price FROM flower.flower ORDER BY Name');
         res.json(rows);
    } catch (err) {
         console.error('Ошибка при получении списка цветов:', err);
         res.status(500).json({ error: 'Ошибка при получении данных о цветах' });
     }
});


app.post('/auth/login', async (req, res) => {
    const { user_login, user_password } = req.body;

    if (!user_login || !user_password) {
        return res.status(400).json({ error: 'Необходимо ввести логин и пароль.' });
    }

    try {
        // Ищем пользователя по логину и паролю
        const [rows] = await pool.query(
            'SELECT idClient, Name FROM flower.client WHERE user_login = ? AND user_password = ?',
            [user_login, user_password]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Неверный логин или пароль.' });
        }

        const user = rows[0];
        // Возвращаем данные пользователя (id и имя)
        res.status(200).json({ 
            id: user.idClient, 
            name: user.Name, 
            message: `Добро пожаловать, ${user.Name}!` 
        });

    } catch (error) {
        console.error('Ошибка при входе:', error);
        res.status(500).json({ error: 'Ошибка сервера при попытке входа.' });
    }
});


app.post('/auth/register', async (req, res) => {
    const { Name, Adress, PhoneNumber, user_login, user_password } = req.body;

    if (!Name || !Adress || !PhoneNumber || !user_login || !user_password) {
        return res.status(400).json({ error: 'Все поля обязательны для заполнения.' });
    }

    let connection;
     try {
        connection = await pool.getConnection();


        const currentDate = new Date().toISOString().slice(0, 10); 


        const [existingUser] = await connection.query(
            'SELECT idClient FROM flower.client WHERE user_login = ?',
            [user_login]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({ error: 'Пользователь с таким логином уже существует.' });
        }


        const [result] = await connection.query(
            'INSERT INTO flower.client (Name, PhoneNumber, Adress, user_login, user_password, DateOfReg) VALUES (?, ?, ?, ?, ?, ?)',
            [Name, PhoneNumber, Adress, user_login, user_password, currentDate] // ДОБАВЛЕН currentDate
        );

        const newUserId = result.insertId;
        

        res.status(201).json({ 
            id: newUserId, 
            name: Name, 
            message: `Пользователь ${Name} успешно зарегистрирован!` 
        });

    } catch (error) {
        console.error('Ошибка при регистрации:', error);
        res.status(500).json({ error: 'Ошибка сервера при регистрации.' });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/order/confirm', async (req, res) => {
     // Входные данные: информация о клиенте и список товаров в корзине
     const { client_id, items } = req.body; 

     if (!client_id || !items || items.length === 0) {
         return res.status(400).json({ error: 'Необходимо указать ID клиента и список товаров (items)' });
     }

     let connection;
     try {
         connection = await pool.getConnection();
         await connection.beginTransaction();

         // 1. Выбираем случайного курьера, который не уволен (DateOfDismissal IS NULL)
         const [courierRows] = await connection.query(`
             SELECT idCourier FROM flower.courier 
             WHERE DateOfDismissal IS NULL
             ORDER BY RAND() 
             LIMIT 1
             `);
            
         if (courierRows.length === 0) {
             await connection.rollback();
             return res.status(503).json({ error: 'B данный момент нет доступных курьеров' });
         }
         const courier_id = courierRows[0].idCourier;


         // 2. Создаем новую запись в таблице 'order'
         // Вычисляем общую стоимость заказа (TotalSum)
         let TotalSum = 0;
         for (const item of items) {
             const [flowerRows] = await connection.query('SELECT Price FROM flower.flower WHERE idFlower = ?', [item.idFlower]);
             if (flowerRows.length === 0) {
                 await connection.rollback();
                 return res.status(404).json({ error: `Цветок c ID ${item.idFlower} не найден` });
             }
             TotalSum += flowerRows[0].Price * item.Quantity;
         }

         const date = new Date().toISOString().slice(0, 10); // Текущая дата
         
         const [orderResult] = await connection.query(
         `INSERT INTO flower.order (Date, id_Client, id_Courier, TotalSum) VALUES (?, ?, ?, ?)`,
         [date, client_id, courier_id, TotalSum]
         );
         const order_id = orderResult.insertId;

         
         // 3. Заполняем таблицу 'orderlist' (список товаров в заказе)
         const orderListInserts = items.map(item => [item.Quantity, item.idFlower, order_id]);
         
         await connection.query(
         'INSERT INTO flower.orderlist (Quantity, id_Flower, id_Order) VALUES ?',
             [orderListInserts]
         );
        // 4. Получаем номер телефона назначенного курьера
        const [courierInfo] = await connection.query(
            'SELECT Number FROM flower.courier WHERE idCourier = ?', 
            [courier_id]
        );
        const courier_phone = courierInfo[0].Number;


        await connection.commit();
        
        res.status(201).json({ 
            message: 'Заказ успешно оформлен!',
            order_id: order_id,
            total_sum: TotalSum,
            courier_phone: courier_phone // Вывод номера курьера
        });

    } catch (err) {
        if (connection) {
            await connection.rollback();
        }
        console.error('Ошибка при оформлении заказа:', err);
        res.status(500).json({ error: 'Ошибка при оформлении заказа', details: err.message });
    } finally {
        if (connection) {
            connection.release();
        }
    }
});


// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
});