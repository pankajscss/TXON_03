
/* =========================================
   1. Select HTML Elements
========================================= */

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");

const message = document.getElementById("message");
const weatherDisplay = document.getElementById("weatherDisplay");

const cityName = document.getElementById("cityName");
const countryName = document.getElementById("countryName");

const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");
const updatedTime = document.getElementById("updatedTime");


/* =========================================
   2. Weather Condition Function
========================================= */

function getWeatherInfo(code, isDay) {

    const weatherConditions = {
        0: ["Clear Sky", isDay ? "☀️" : "🌙"],
        1: ["Mainly Clear", isDay ? "🌤️" : "🌙"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Depositing Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Dense Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Heavy Freezing Drizzle", "🌧️"],
        61: ["Slight Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Heavy Freezing Rain", "🌧️"],
        71: ["Slight Snowfall", "🌨️"],
        73: ["Moderate Snowfall", "❄️"],
        75: ["Heavy Snowfall", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Slight Rain Showers", "🌦️"],
        81: ["Moderate Rain Showers", "🌧️"],
        82: ["Violent Rain Showers", "⛈️"],
        85: ["Slight Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm with Hail", "⛈️"]
    };

    return weatherConditions[code] || ["Unknown Weather", "🌡️"];
}


/* =========================================
   3. Get City Coordinates
========================================= */

async function getCityCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city name.");
    }

    return data.results[0];
}


/* =========================================
   4. Fetch Weather Data
========================================= */

async function getWeather(latitude, longitude) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve weather information.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather data is currently unavailable.");
    }

    return data.current;
}


/* =========================================
   5. Display Weather Information
========================================= */

function displayWeather(location, weather) {

    cityName.textContent = location.name;

    countryName.textContent = [
        location.admin1,
        location.country
    ].filter(Boolean).join(", ");

    temperature.textContent =
        `${Math.round(weather.temperature_2m)}°C`;

    humidity.textContent =
        `${weather.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${weather.wind_speed_10m} km/h`;

    feelsLike.textContent =
        `${Math.round(weather.apparent_temperature)}°C`;

    const condition = getWeatherInfo(
        weather.weather_code,
        weather.is_day === 1
    );

    weatherCondition.textContent = condition[0];
    weatherIcon.textContent = condition[1];

    updatedTime.textContent =
        `Weather data time: ${weather.time.replace("T", " ")}`;

    weatherDisplay.hidden = false;

}


/* =========================================
   6. Search City and Load Weather
========================================= */

async function searchWeather(city) {

    message.textContent = "Loading weather information...";
    weatherDisplay.hidden = true;
    searchButton.disabled = true;

    try {

        // First get city coordinates
        const location = await getCityCoordinates(city);

        // Then get weather data
        const weather = await getWeather(
            location.latitude,
            location.longitude
        );

        // Display the result
        displayWeather(location, weather);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;
        weatherDisplay.hidden = true;

    } finally {

        searchButton.disabled = false;

    }

}


/* =========================================
   7. Search Form Validation
========================================= */

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {

        message.textContent = "Please enter a city name.";

        cityInput.focus();

        return;
    }

    if (!/^[\p{L}\p{M}\s.'-]+$/u.test(city)) {

        message.textContent =
            "Please enter a valid city name.";

        cityInput.focus();

        return;
    }

    searchWeather(city);

});


/* =========================================
   8. Initial Message
========================================= */

message.textContent =
    "Enter a city name to check its weather.";
