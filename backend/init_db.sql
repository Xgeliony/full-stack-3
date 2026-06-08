CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS genres (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS movies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    release_year INTEGER,
    genre_id INTEGER REFERENCES genres(id),
    poster_path VARCHAR(255),
    trailer_path VARCHAR(255)
);

-- Создаем админа по умолчанию (пароль: admin)
-- Хэш для 'admin' сгенерирован заранее (bcrypt) для простоты
INSERT INTO users (username, password_hash) 
VALUES ('admin', '$2b$10$tZ2.95H3Z11fS3F1P9o4IeH/A/B.M3jA.0VjL3yK6XJ89a1HwJ2K2')
ON CONFLICT (username) DO NOTHING;
