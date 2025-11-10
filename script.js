const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherInfo = document.getElementById("weatherInfo");

searchBtn.addEventListener("click", function () {
  const city = cityInput.value.trim();

  if (city === "") {
    weatherInfo.textContent = "Please enter a city name.";
    weatherInfo.style.backgroundColor = "#fafafa";
    return;
  }

  fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + city)
    .then(function(response) {
      return response.json();
    })
    .then(function(data) {
      if (!data.results || data.results.length === 0) {
        weatherInfo.textContent = "City not found.";
        weatherInfo.style.backgroundColor = "#fafafa";
        return;
      }

      const choices = data.results.map(function(place) {
        return {
          name: place.name,
          lat: place.latitude,
          lon: place.longitude
        };
      }).slice(0, 3);

      if (choices.length > 1) {
        weatherInfo.innerHTML = "<strong>Did you mean:</strong><br><br>";

        choices.forEach(function(choice) {
          const btn = document.createElement("button");
          btn.textContent = choice.name;

          btn.addEventListener("click", function() {
            fetchWeather(choice.lat, choice.lon);
          });

          weatherInfo.appendChild(btn);
        });

        return;
      }

      const only = choices[0];
      return fetchWeather(only.lat, only.lon);
    })
    .catch(function() {
      weatherInfo.textContent = "Something went wrong. Try again.";
      weatherInfo.style.backgroundColor = "#fafafa";
    });
});

function fetchWeather(lat, lon) {
  return fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current_weather=true")
    .then(function(response) {
      return response.json();
    })
    .then(function(weatherData) {
      if (!weatherData || !weatherData.current_weather) {
        weatherInfo.textContent = "Weather data unavailable.";
        weatherInfo.style.backgroundColor = "#fafafa";
        return;
      }

      const tempC = weatherData.current_weather.temperature;
      const tempF = (tempC * 9/5) + 32;
      const wind = weatherData.current_weather.windspeed;

      // Temperature → Color
      if (tempF < 40) {
        weatherInfo.style.backgroundColor = "#dff1ff"; // cold
      } else if (tempF > 75) {
        weatherInfo.style.backgroundColor = "#ffe4d8"; // warm
      } else {
        weatherInfo.style.backgroundColor = "#fff6d1"; // mild
      }

      weatherInfo.textContent = "Temperature: " + tempF.toFixed(1) + "°F, Wind Speed: " + wind + " km/h";
    })
    .catch(function() {
      weatherInfo.textContent = "Something went wrong while getting weather.";
      weatherInfo.style.backgroundColor = "#fafafa";
    });
}
