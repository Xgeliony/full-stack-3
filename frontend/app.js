const API_URL = 'http://localhost:3000/api';

// --- Инициализация ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();

    // Обработчик логина
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (res.ok) {
                document.getElementById('login-error').innerText = '';
                showScreen('admin-screen');
                loadGenres();
                loadMovies();
            } else {
                document.getElementById('login-error').innerText = data.error;
            }
        } catch (err) {
            console.error(err);
        }
    });

    // Обработчик выхода
    document.getElementById('btn-logout').addEventListener('click', async () => {
        await fetch(`${API_URL}/logout`, { method: 'POST' });
        showScreen('login-screen');
    });

    // Навигация
    document.getElementById('nav-movies').addEventListener('click', (e) => {
        e.preventDefault();
        switchNav('nav-movies', 'section-movies');
        loadMovies();
    });
    
    document.getElementById('nav-genres').addEventListener('click', (e) => {
        e.preventDefault();
        switchNav('nav-genres', 'section-genres');
        loadGenres();
    });

    // Форма жанра
    document.getElementById('genre-form').addEventListener('submit', saveGenre);

    // Форма фильма
    document.getElementById('movie-form').addEventListener('submit', saveMovie);
});

// --- Навигация и экраны ---
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function switchNav(navId, sectionId) {
    document.querySelectorAll('.sidebar a').forEach(a => a.classList.remove('active'));
    document.getElementById(navId).classList.add('active');
    
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
}

// --- Проверка авторизации ---
async function checkAuth() {
    try {
        const res = await fetch(`${API_URL}/check-auth`);
        const data = await res.json();
        if (data.authenticated) {
            showScreen('admin-screen');
            loadGenres();
            loadMovies();
        } else {
            showScreen('login-screen');
        }
    } catch (err) {
        showScreen('login-screen');
    }
}

// --- Управление жанрами ---
async function loadGenres() {
    const res = await fetch(`${API_URL}/genres`);
    const genres = await res.json();
    
    const tbody = document.getElementById('genres-list');
    tbody.innerHTML = '';
    
    // Также обновляем select в фильтре и форме добавления фильма
    const filterSelect = document.getElementById('filter-genre');
    const formSelect = document.getElementById('movie-genre');
    filterSelect.innerHTML = '<option value="">Все жанры</option>';
    formSelect.innerHTML = '';

    genres.forEach(g => {
        // Таблица
        tbody.innerHTML += `
            <tr>
                <td>${g.id}</td>
                <td>${g.name}</td>
                <td>${g.description || ''}</td>
                <td class="action-links">
                    <a onclick="editGenre(${g.id}, '${g.name}', '${g.description || ''}')">Ред.</a>
                    <a class="delete" onclick="deleteGenre(${g.id})">Удал.</a>
                </td>
            </tr>
        `;
        // Selects
        filterSelect.innerHTML += `<option value="${g.id}">${g.name}</option>`;
        formSelect.innerHTML += `<option value="${g.id}">${g.name}</option>`;
    });
}

function showGenreModal() {
    document.getElementById('genre-id').value = '';
    document.getElementById('genre-name').value = '';
    document.getElementById('genre-desc').value = '';
    document.getElementById('genre-modal-title').innerText = 'Добавить жанр';
    document.getElementById('genre-modal').classList.add('active');
}

function editGenre(id, name, desc) {
    document.getElementById('genre-id').value = id;
    document.getElementById('genre-name').value = name;
    document.getElementById('genre-desc').value = desc !== 'undefined' ? desc : '';
    document.getElementById('genre-modal-title').innerText = 'Редактировать жанр';
    document.getElementById('genre-modal').classList.add('active');
}

async function saveGenre(e) {
    e.preventDefault();
    const id = document.getElementById('genre-id').value;
    const name = document.getElementById('genre-name').value;
    const description = document.getElementById('genre-desc').value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/genres/${id}` : `${API_URL}/genres`;

    try {
        await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description })
        });
        closeModals();
        loadGenres();
    } catch (err) {
        alert('Ошибка сохранения жанра');
    }
}

async function deleteGenre(id) {
    if (!confirm('Вы уверены, что хотите удалить этот жанр?')) return;
    try {
        const res = await fetch(`${API_URL}/genres/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) alert(data.error);
        else loadGenres();
    } catch (err) {
        alert('Ошибка при удалении');
    }
}

// --- Управление фильмами ---
async function loadMovies() {
    const search = document.getElementById('filter-title').value;
    const genre = document.getElementById('filter-genre').value;
    const yearFrom = document.getElementById('filter-year-from').value;
    const yearTo = document.getElementById('filter-year-to').value;

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (genre) params.append('genre', genre);
    if (yearFrom) params.append('yearFrom', yearFrom);
    if (yearTo) params.append('yearTo', yearTo);

    const res = await fetch(`${API_URL}/movies?${params.toString()}`);
    const movies = await res.json();

    const container = document.getElementById('movies-list');
    container.innerHTML = '';

    movies.forEach(m => {
        const posterSrc = m.poster_path ? `http://localhost:3000${m.poster_path}` : 'https://via.placeholder.com/300x400?text=No+Poster';
        
        // Видео-плеер для трейлера
        let trailerHtml = '';
        if (m.trailer_path) {
            trailerHtml = `
                <video class="video-preview" controls style="display:block">
                    <source src="http://localhost:3000${m.trailer_path}" type="video/mp4">
                    Ваш браузер не поддерживает видео.
                </video>`;
        }

        container.innerHTML += `
            <div class="movie-card">
                <img src="${posterSrc}" class="movie-poster" alt="${m.title}">
                <div class="movie-info">
                    <h3>${m.title}</h3>
                    <div class="movie-meta">
                        <span>${m.release_year} г.</span>
                        <span>${m.genre_name || 'Без жанра'}</span>
                    </div>
                    <div class="movie-desc">${m.description || ''}</div>
                    ${trailerHtml}
                    <div class="movie-actions">
                        <button class="btn secondary" onclick="editMovie(${m.id}, '${m.title.replace(/'/g, "\\'")}', '${(m.description || '').replace(/'/g, "\\'")}', ${m.release_year}, ${m.genre_id})">Редактировать</button>
                        <button class="btn outline delete" onclick="deleteMovie(${m.id})">Удалить</button>
                    </div>
                </div>
            </div>
        `;
    });
}

function showMovieModal() {
    document.getElementById('movie-id').value = '';
    document.getElementById('movie-form').reset();
    document.getElementById('movie-modal-title').innerText = 'Добавить фильм';
    document.getElementById('movie-modal').classList.add('active');
}

function editMovie(id, title, desc, year, genre_id) {
    document.getElementById('movie-id').value = id;
    document.getElementById('movie-title').value = title;
    document.getElementById('movie-desc').value = desc !== 'undefined' ? desc : '';
    document.getElementById('movie-year').value = year;
    document.getElementById('movie-genre').value = genre_id;
    
    // Очищаем инпуты файлов (их нельзя предзаполнить из соображений безопасности)
    document.getElementById('movie-poster').value = '';
    document.getElementById('movie-trailer').value = '';

    document.getElementById('movie-modal-title').innerText = 'Редактировать фильм';
    document.getElementById('movie-modal').classList.add('active');
}

async function saveMovie(e) {
    e.preventDefault();
    
    const id = document.getElementById('movie-id').value;
    const title = document.getElementById('movie-title').value;
    const desc = document.getElementById('movie-desc').value;
    const year = document.getElementById('movie-year').value;
    const genre = document.getElementById('movie-genre').value;
    const poster = document.getElementById('movie-poster').files[0];
    const trailer = document.getElementById('movie-trailer').files[0];

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', desc);
    formData.append('release_year', year);
    formData.append('genre_id', genre);
    if (poster) formData.append('poster', poster);
    if (trailer) formData.append('trailer', trailer);

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/movies/${id}` : `${API_URL}/movies`;

    try {
        await fetch(url, {
            method,
            body: formData // Content-Type браузер установит сам
        });
        closeModals();
        loadMovies();
    } catch (err) {
        alert('Ошибка сохранения фильма');
    }
}

async function deleteMovie(id) {
    if (!confirm('Удалить фильм навсегда? Это также удалит его постер и трейлер.')) return;
    try {
        await fetch(`${API_URL}/movies/${id}`, { method: 'DELETE' });
        loadMovies();
    } catch (err) {
        alert('Ошибка при удалении');
    }
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}
