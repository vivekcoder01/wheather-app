import { useState } from "react";
import "./App.css";

const API_KEY = "YOUR_API_KEY"; // 🔑 OpenWeather key

function App() {
  const [pin, setPin] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  // 🔹 Show weather UI
  const renderWeather = (data, note = "") => {
    setError("");
    setWeather({
      city: data.name,
      temp: data.main.temp,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      condition: data.weather[0].main,
      icon: data.weather[0].icon,
      note
    });
  };

  // 🔹 Fetch by GPS
  const getWeatherByGPS = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
        )
          .then(res => res.json())
          .then(data => renderWeather(data, "📍 Showing current location weather"))
          .catch(() => setError("GPS weather failed"));
      },
      () => setError("Location permission denied")
    );
  };

  // 🔹 Fetch by PIN → fallback to GPS
  const getWeatherByPin = () => {
    if (pin.length !== 6) {
      setError("Enter valid 6-digit PIN");
      return;
    }

    fetch(
      `https://api.openweathermap.org/data/2.5/weather?zip=${pin},IN&units=metric&appid=${API_KEY}`
    )
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => renderWeather(data))
      .catch(() => {
        setError("PIN not supported, using GPS...");
        getWeatherByGPS();
      });
  };

  return (
    <div className="app">
      <h2>🌦 React Weather App</h2>

      <input
        type="text"
        placeholder="Enter PIN Code"
        value={pin}
        onChange={e => setPin(e.target.value)}
      />

      <button onClick={getWeatherByPin}>Get Weather by PIN</button>
      <button onClick={getWeatherByGPS}>Use Current Location</button>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="card">
          <h3>{weather.city}</h3>
          <img
            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
            alt={weather.condition}
          />
          <p><b>{weather.condition}</b></p>
          <p>🌡 {weather.temp} °C</p>
          <p>💧 {weather.humidity}%</p>
          <p>🌬 {weather.wind} m/s</p>
          <small>{weather.note}</small>
        </div>
      )}
    </div>
  );
}

export default App;
