const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");

const cityNameEl = document.getElementById("cityName");
const weatherIconEl = document.getElementById("weatherIcon");
const temperatureEl = document.getElementById("temperature");
const conditionEl = document.getElementById("condition");
const humidityEl = document.getElementById("humidity");
const feelsLikeEl = document.getElementById("feelsLike");
const windSpeedEl = document.getElementById("windSpeed");

const weatherCodes = {
    0: { text: "Clear sky", icon: "01d" },
    1: { text: "Mainly clear", icon: "02d" },
    2: { text: "Partly cloudy", icon: "03d" },
    3: { text: "Overcast", icon: "04d" },
    45: { text: "Foggy", icon: "50d" },
    48: { text: "Rime fog", icon: "50d" },
    51: { text: "Light drizzle", icon: "09d" },
    61: { text: "Slight rain", icon: "10d" },
    63: { text: "Moderate rain", icon: "10d" },
    65: { text: "Heavy rain", icon: "10d" },
    80: { text: "Rain showers", icon: "09d" },
    95: { text: "Thunderstorm", icon: "11d" }
};

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();
    if (!city) return;
    fetchWeather(city);
});

async function fetchWeather(city) {
    message.classList.add("loading");
    message.textContent = "Fetching weather data...";
    weatherResult.classList.add("hidden");

    try {
        // 1. Get city coordinates (latitude & longitude)
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const place = geoData.results[0];

        // 2. Fetch live weather for those coordinates
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&wind_speed_unit=ms`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();

        displayWeather(place, weatherData.current);
        message.textContent = "";
        message.classList.remove("loading");
    } catch (error) {
        message.classList.remove("loading");
        message.textContent = `Error: ${error.message}`;
        weatherResult.classList.add("hidden");
    }
}

function displayWeather(place, current) {
    const info = weatherCodes[current.weather_code] || { text: "Partly cloudy", icon: "02d" };

    cityNameEl.textContent = `${place.name}, ${place.country_code}`;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${info.icon}@2x.png`;
    weatherIconEl.alt = info.text;

    temperatureEl.textContent = `${Math.round(current.temperature_2m)}°C`;
    conditionEl.textContent = info.text;
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°C`;
    windSpeedEl.textContent = `${current.wind_speed_10m} m/s`;

    weatherResult.classList.remove("hidden");
}