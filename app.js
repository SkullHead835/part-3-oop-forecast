function WeatherApp() {
    this.apiKey = "YOUR_API_KEY";
    this.cityInput = document.getElementById("city-input");
    this.searchBtn = document.getElementById("search-btn");
    this.weatherResult = document.getElementById("weather-result");
    this.forecastResult = document.getElementById("forecast-result");
    this.messageDiv = document.getElementById("message");
}

WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));
    this.cityInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.handleSearch();
    });
    this.showWelcome();
};

WeatherApp.prototype.showWelcome = function () {
    this.messageDiv.innerHTML = "<p>Search for a city to see weather details.</p>";
};

WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();
    if (!city) {
        this.showError("Please enter a city name.");
        return;
    }
    this.getWeather(city);
    this.cityInput.value = "";
};

WeatherApp.prototype.getWeather = async function (city) {
    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${this.apiKey}&units=metric`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${this.apiKey}&units=metric`;

    try {
        this.showLoading();
        const [weatherRes, forecastRes] = await Promise.all([
            axios.get(weatherURL),
            axios.get(forecastURL)
        ]);

        this.displayWeather(weatherRes.data);
        const processed = this.processForecastData(forecastRes.data.list);
        this.displayForecast(processed);
        this.messageDiv.innerHTML = "";
    } catch (error) {
        this.showError("City not found. Please enter a valid city.");
    }
};

WeatherApp.prototype.displayWeather = function (data) {
    this.weatherResult.innerHTML = `
        <h2>${data.name}</h2>
        <p>Temperature: ${data.main.temp}°C</p>
        <p>${data.weather[0].description}</p>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" />
    `;
};

WeatherApp.prototype.processForecastData = function (list) {
    return list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);
};

WeatherApp.prototype.displayForecast = function (forecastList) {
    this.forecastResult.innerHTML = "";
    forecastList.forEach(item => {
        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString("en-US", { weekday: "short" });

        this.forecastResult.innerHTML += `
            <div class="forecast-card">
                <h4>${day}</h4>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" />
                <p>${item.main.temp}°C</p>
                <p>${item.weather[0].description}</p>
            </div>
        `;
    });
};

WeatherApp.prototype.showLoading = function () {
    this.messageDiv.innerHTML = "<p class='loading'>Loading...</p>";
};

WeatherApp.prototype.showError = function (msg) {
    this.messageDiv.innerHTML = `<p class='error'>${msg}</p>`;
};

const app = new WeatherApp();
app.init();
