document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initLoader();
    handleSession();
    setupEventListeners();
});

// Custom Cursor Logic
function initCursor() {
    const cursor = document.getElementById('custom-cursor');
    const follower = document.getElementById('cursor-follower');

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';

        // Follower with slight lag
        setTimeout(() => {
            follower.style.left = e.clientX - 16 + 'px';
            follower.style.top = e.clientY - 16 + 'px';
        }, 50);
    });

    document.addEventListener('mousedown', () => {
        follower.style.transform = 'scale(0.8)';
    });

    document.addEventListener('mouseup', () => {
        follower.style.transform = 'scale(1)';
    });

    // Add hover effect to all interactive elements
    const interactiveElements = 'button, a, input, .nav-item, .product-card';
    document.querySelectorAll(interactiveElements).forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
}

// Loader Logic
function initLoader() {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 500);
    }, 1500);
}

// View Management
function switchView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
        view.style.display = 'none';
        view.style.opacity = '0';
    });

    const activeView = document.getElementById(viewId);
    activeView.style.display = viewId === 'admin-view' ? 'flex' : (viewId === 'user-view' ? 'block' : 'flex');

    // Trigger animation
    setTimeout(() => {
        activeView.classList.add('active');
        activeView.style.opacity = '1';
    }, 50);

    if (viewId === 'admin-view') fetchProducts();
    if (viewId === 'user-view') fetchWeather();
}

// Session Management
function handleSession() {
    const userSession = localStorage.getItem('userSession');
    if (userSession) {
        const session = JSON.parse(userSession);
        switchView(session.type === 'admin' ? 'admin-view' : 'user-view');
    } else {
        switchView('login-view');
    }
}

// Event Listeners
function setupEventListeners() {
    // Login Form
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pass = document.getElementById('password').value;
        const errorEl = document.getElementById('login-error');

        if (pass === 'Admin123') {
            localStorage.setItem('userSession', JSON.stringify({ type: 'admin' }));
            switchView('admin-view');
        } else if (pass === 'User123') {
            localStorage.setItem('userSession', JSON.stringify({ type: 'user' }));
            switchView('user-view');
        } else {
            errorEl.textContent = '❌ Invalid Credentials. Access Denied.';
            errorEl.style.display = 'block';
            setTimeout(() => {
                errorEl.textContent = '';
            }, 3000);
        }
    });

    // Logout
    document.querySelectorAll('.logout-btn, .logout-btn-user').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('loader').style.display = 'flex';
            document.getElementById('loader').style.opacity = '1';

            setTimeout(() => {
                localStorage.removeItem('userSession');
                switchView('login-view');
                document.getElementById('loader').style.opacity = '0';
                setTimeout(() => document.getElementById('loader').style.display = 'none', 500);
            }, 1000);
        });
    });
}

// Global Weather State
let currentCity = 'London';
let currentLat = 51.5074;
let currentLon = -0.1278;

// API: Search City (Geocoding)
async function searchCity() {
    const input = document.getElementById('weather-city-input');
    const status = document.getElementById('weather-status');
    const cityName = input.value.trim();

    if (!cityName) return;

    status.textContent = `🛰️ Locating ${cityName}...`;
    status.className = 'search-status';

    try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            const city = data.results[0];
            currentCity = city.name;
            currentLat = city.latitude;
            currentLon = city.longitude;
            input.value = '';
            status.textContent = `✅ Found ${currentCity}. Syncing data...`;
            fetchWeather();
        } else {
            status.textContent = `❌ Location "${cityName}" not found in database.`;
            status.className = 'search-status error';
        }
    } catch (error) {
        status.textContent = '❌ Connection failure during location scan.';
        status.className = 'search-status error';
    }
}

// Event Listeners
function setupEventListeners() {
    // Login Form
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', (e) => {
        // ... (login logic already exists)
        e.preventDefault();
        const pass = document.getElementById('password').value;
        const errorEl = document.getElementById('login-error');

        if (pass === 'Admin123') {
            localStorage.setItem('userSession', JSON.stringify({ type: 'admin' }));
            switchView('admin-view');
        } else if (pass === 'User123') {
            localStorage.setItem('userSession', JSON.stringify({ type: 'user' }));
            switchView('user-view');
        } else {
            errorEl.textContent = '❌ Invalid Credentials. Access Denied.';
            errorEl.style.display = 'block';
            setTimeout(() => {
                errorEl.textContent = '';
            }, 3000);
        }
    });

    // Logout
    document.querySelectorAll('.logout-btn, .logout-btn-user').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('loader').style.display = 'flex';
            document.getElementById('loader').style.opacity = '1';

            setTimeout(() => {
                localStorage.removeItem('userSession');
                switchView('login-view');
                document.getElementById('loader').style.opacity = '0';
                setTimeout(() => document.getElementById('loader').style.display = 'none', 500);
            }, 1000);
        });
    });

    // Weather Search
    const searchBtn = document.getElementById('weather-search-btn');
    const searchInput = document.getElementById('weather-city-input');

    if (searchBtn) {
        searchBtn.addEventListener('click', searchCity);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchCity();
        });
    }
}
async function fetchProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '<div class="spinner"></div>';

    try {
        const response = await fetch('https://fakestoreapi.com/products?limit=8');
        const products = await response.json();

        grid.innerHTML = products.map(p => `
            <div class="product-card glass">
                <img src="${p.image}" alt="${p.title}" class="product-img">
                <h3 style="font-size: 0.9rem; margin-bottom: 0.5rem; height: 40px; overflow: hidden;">${p.title}</h3>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="color: var(--primary); font-weight: 800;">$${p.price}</span>
                    <span style="font-size: 0.8rem; color: var(--text-dim);">⭐ ${p.rating.rate}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        grid.innerHTML = '<p>Error loading systems data.</p>';
    }
}

// API: Fetch Weather (User)
async function fetchWeather() {
    const container = document.getElementById('weather-container');
    const status = document.getElementById('weather-status');
    const header = document.querySelector('.glow-text-alt');

    container.innerHTML = '<div class="spinner"></div>';
    header.textContent = `Environment: ${currentCity}`;

    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${currentLat}&longitude=${currentLon}&current_weather=true`);
        const data = await response.json();
        const weather = data.current_weather;

        container.innerHTML = `
            <div class="weather-card glass">
                <div class="weather-icon">🌡️</div>
                <div class="temp">${weather.temperature}°C</div>
                <p>Ambient Temperature</p>
            </div>
            <div class="weather-card glass">
                <div class="weather-icon">🌬️</div>
                <div class="temp" style="font-size: 2rem;">${weather.windspeed} <span style="font-size: 1rem;">km/h</span></div>
                <p>Atmospheric Velocity</p>
            </div>
            <div class="weather-card glass">
                <div class="weather-icon">🌀</div>
                <div class="temp" style="font-size: 2rem;">Code ${weather.weathercode}</div>
                <p>Metrological Status</p>
            </div>
        `;

        if (status.textContent.includes('Syncing')) {
            setTimeout(() => status.textContent = '', 2000);
        }
    } catch (error) {
        container.innerHTML = '<p>Error syncronizing with weather satellite.</p>';
    }
}
