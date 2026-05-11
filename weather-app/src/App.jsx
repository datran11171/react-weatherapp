import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
import './App.css'
import WeatherCard from './WeatherCard'

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchWeather() {
    setLoading(true);

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    );
    const geoData = await geoRes.json();
    const { latitude, longitude } = geoData.results[0];

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`
    );
    const data = await res.json();

    setWeather(data.current);
    setLoading(false);
  }

  return (
  <div className ="app">
    <h1>Weather App</h1>
    <p>Search for a city to see the weather.</p>
    <input
      value = {city}
      onChange = {(e) => setCity(e.target.value)}
      placeholder = "Enter a city..."

    />

    <button onClick={fetchWeather}>
      {loading ? 'Loading...' : 'Get Weather'}
    </button>
    <WeatherCard weather = {weather} />

  </div>
  )

}

export default App
