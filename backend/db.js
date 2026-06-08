const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Базовые настройки студента (поменяйте пароль на свой, если не подходит)
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres', // создадим таблицы прямо в дефолтной БД для простоты
    password: 'postgres',
    port: 5432,
});

// Инициализация базы данных
const initDB = async () => {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'init_db.sql'), 'utf8');
        await pool.query(sql);
        console.log('База данных успешно инициализирована!');
    } catch (err) {
        console.error('Ошибка инициализации БД. Проверьте пароль от PostgreSQL в db.js:', err.message);
    }
};

module.exports = {
    query: (text, params) => pool.query(text, params),
    initDB
};
