const API_KEY = "57df1d0fedc126bfffe020d94ff6ebd9";


const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const forecastContainer = document.getElementById("forecastContainer");
const errorMsg = document.getElementById("errorMsg");
const loading = document.getElementById("loading");
const favoritesList = document.getElementById("favoritesList");
const themeBtn = document.getElementById("themeBtn");


async function getWeather(city) {

    try {
        const currentResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!currentResponse.ok) {
            throw new Error("City not found");
        }

        const currentData = await currentResponse.json();

        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
        );

        const forecastData = await forecastResponse.json();

        return {
            current: currentData,
            forecast: forecastData
        };

    } catch (error) {
        throw error;
    }
}


async function searchWeather(city) {

    if (!city) return;

    loading.classList.remove("hidden");
    errorMsg.classList.add("hidden");
    weatherCard.innerHTML = "";
    weatherCard.classList.add("hidden");
    forecastContainer.innerHTML = "";

    try {
        const weatherData = await getWeather(city);

        displayCurrentWeather(weatherData.current);
        displayForecast(weatherData.forecast);

    } catch (error) {
        errorMsg.textContent = error.message;
        errorMsg.classList.remove("hidden");
    } finally {
        loading.classList.add("hidden");
    }
}


function displayCurrentWeather(data) {

    weatherCard.innerHTML = `
        <h2 class="text-2xl font-bold mb-2">${data.name}</h2>
        <p class="text-4xl font-semibold mb-2">
            ${Math.round(data.main.temp)}°C
        </p>
        <p class="capitalize mb-2">${data.weather[0].description}</p>
        <p>Humidity: ${data.main.humidity}%</p>
        <p>Wind Speed: ${data.wind.speed} m/s</p>
        <button 
            onclick="addFavorite('${data.name}')"
            class="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
            Add to Favorites
        </button>
    `;

    weatherCard.classList.remove("hidden");
}


function displayForecast(data) {

    const dailyData = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyData.slice(0, 5).forEach(day => {

        const card = document.createElement("div");

        card.className =
            "bg-white dark:bg-gray-800 p-4 rounded-xl shadow text-center";

        card.innerHTML = `
            <p class="font-semibold">
                ${new Date(day.dt_txt).toDateString()}
            </p>
            <p class="text-xl font-bold">
                ${Math.round(day.main.temp)}°C
            </p>
            <p>${day.weather[0].main}</p>
        `;

        forecastContainer.appendChild(card);
    });
}

function addFavorite(city) {

    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (!favorites.includes(city)) {
        favorites.push(city);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        loadFavorites();
    }
}

function removeFavorite(city) {

    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    favorites = favorites.filter(item => item !== city);

    localStorage.setItem("favorites", JSON.stringify(favorites));
    loadFavorites();
}

function loadFavorites() {

    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    favoritesList.innerHTML = "";

    favorites.forEach(city => {

        const div = document.createElement("div");

        div.className =
            "flex justify-between items-center bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg";

        div.innerHTML = `
            <span 
                class="cursor-pointer hover:underline"
                onclick="searchWeather('${city}')">
                ${city}
            </span>

            <button 
                onclick="removeFavorite('${city}')"
                class="bg-red-500 text-white px-2 py-1 rounded">
                X
            </button>
        `;

        favoritesList.appendChild(div);
    });
}

let debounceTimer;

function debounceSearch() {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        const city = cityInput.value.trim();
        searchWeather(city);
    }, 500);
}


themeBtn.addEventListener("click", () => {

    document.documentElement.classList.toggle("dark");

    if (document.documentElement.classList.contains("dark")) {
        themeBtn.textContent = "☀️";
    } else {
        themeBtn.textContent = "🌕";
    }
});


searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    searchWeather(city);
});

cityInput.addEventListener("input", debounceSearch);

document.addEventListener("DOMContentLoaded", () => {
    loadFavorites();
});