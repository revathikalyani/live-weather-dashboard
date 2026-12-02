
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const statusBox = document.getElementById("status");
const weatherContent = document.getElementById("weatherContent");
const forecastContainer = document.getElementById("forecast");

// Weather codes and their descriptions and icons
const weatherCodes = {
  0: { label: "Clear Sky", icon: "☀️" },
  1: { label: "Mainly Clear", icon: "🌤️" },
  2: { label: "Partly Cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Depositing Rime Fog", icon: "🌫️" },
  51: { label: "Light Drizzle", icon: "🌦️" },
  53: { label: "Moderate Drizzle", icon: "🌦️" },
  55: { label: "Dense Drizzle", icon: "🌧️" },
  56: { label: "Freezing Drizzle", icon: "🌧️" },
  57: { label: "Heavy Freezing Drizzle", icon: "🌧️" },
  61: { label: "Slight Rain", icon: "🌧️" },
  63: { label: "Moderate Rain", icon: "🌧️" },
  65: { label: "Heavy Rain", icon: "🌧️" },
  66: { label: "Freezing Rain", icon: "🌧️" },
  67: { label: "Heavy Freezing Rain", icon: "🌧️" },
  71: { label: "Slight Snow", icon: "🌨️" },
  73: { label: "Moderate Snow", icon: "❄️" },
  75: { label: "Heavy Snow", icon: "❄️" },
  77: { label: "Snow Grains", icon: "❄️" },
  80: { label: "Slight Rain Showers", icon: "🌦️" },
  81: { label: "Moderate Rain Showers", icon: "🌧️" },
  82: { label: "Violent Rain Showers", icon: "⛈️" },
  85: { label: "Slight Snow Showers", icon: "🌨️" },
  86: { label: "Heavy Snow Showers", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm with Hail", icon: "⛈️" },
  99: { label: "Heavy Thunderstorm with Hail", icon: "⛈️" }
};

// Get weather information for a code
function getWeatherInfo(code) {
  return weatherCodes[code] || {
    label: "Unknown Conditions",
    icon: "🌡️"
  };
}

// Step 1: Find the city using Geocoding API
async function findCity(name) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
    encodeURIComponent(name);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("The city search service is not responding.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please check the city name.");
  }

  const city = data.results[0];

  return {
    name: city.name,
    country: city.country || "",
    latitude: city.latitude,
    longitude: city.longitude
  };
}

// Step 2: Get weather using Forecast API
async function getWeather(lat, lon) {
  const url =
    "https://api.open-meteo.com/v1/forecast?" +
    "latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m" +
    "&daily=temperature_2m_max,temperature_2m_min,weather_code" +
    "&forecast_days=5" +
    "&timezone=auto";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not load the weather forecast.");
  }

  return await response.json();
}

// Step 3: Display current weather
function displayCurrentWeather(city, weather) {
  const current = weather.current;
  const info = getWeatherInfo(current.weather_code);

  document.getElementById("cityName").textContent = city.name;
  document.getElementById("countryName").textContent = city.country;
  document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  document.getElementById("currentIcon").textContent = info.icon;
  document.getElementById("temperature").textContent =
    Math.round(current.temperature_2m);

  document.getElementById("weatherDescription").textContent =
    info.label;

  document.getElementById("feelsLike").textContent =
    Math.round(current.apparent_temperature) + "°C";

  document.getElementById("humidity").textContent =
    current.relative_humidity_2m + "%";

  document.getElementById("windSpeed").textContent =
    Math.round(current.wind_speed_10m) + " km/h";

  document.getElementById("precipitation").textContent =
    current.precipitation + " mm";
}

// Step 4: Display five-day forecast
function displayForecast(weather) {
  forecastContainer.replaceChildren();

  const daily = weather.daily;

  daily.time.forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);

    const card = document.createElement("div");
    card.className = "forecast-card";

    const day = document.createElement("p");
    day.className = "forecast-day";
    day.textContent = new Date(date + "T12:00:00").toLocaleDateString(
      "en-IN",
      { weekday: "short", day: "numeric" }
    );

    const icon = document.createElement("div");
    icon.className = "forecast-icon";
    icon.textContent = info.icon;

    const condition = document.createElement("p");
    condition.className = "forecast-condition";
    condition.textContent = info.label;

    const temperatures = document.createElement("div");
    temperatures.className = "forecast-temperatures";

    const max = document.createElement("span");
    max.className = "forecast-max";
    max.textContent = Math.round(daily.temperature_2m_max[index]) + "°";

    const min = document.createElement("span");
    min.className = "forecast-min";
    min.textContent = Math.round(daily.temperature_2m_min[index]) + "°";

    temperatures.append(max, min);
    card.append(day, icon, condition, temperatures);
    forecastContainer.appendChild(card);
  });
}

// Step 5: Search and load weather
async function loadWeather(name) {
  if (!name.trim()) {
    statusBox.textContent = "Please enter a city name.";
    statusBox.className = "status error";
    cityInput.focus();
    return;
  }

  searchBtn.disabled = true;
  searchBtn.textContent = "Loading...";
  statusBox.textContent = "Fetching live weather...";
  statusBox.className = "status";
  weatherContent.hidden = true;

  try {
    const city = await findCity(name);
    const weather = await getWeather(
      city.latitude,
      city.longitude
    );

    displayCurrentWeather(city, weather);
    displayForecast(weather);

    weatherContent.hidden = false;

    statusBox.textContent =
      "Weather successfully loaded for " + city.name + "!";

    statusBox.className = "status success";

    cityInput.value = city.name;

    // Remember the last searched city
    localStorage.setItem("lastCity", city.name);

  } catch (error) {
    if (error instanceof TypeError) {
      statusBox.textContent =
        "Network problem. Please check your internet connection.";
    } else {
      statusBox.textContent = error.message;
    }

    statusBox.className = "status error";

  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

// Step 6: Handle search form submission
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const cityName = cityInput.value.trim();
  loadWeather(cityName);
});

// Step 7: Load the previous city automatically
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
  cityInput.value = lastCity;
  loadWeather(lastCity);
}
