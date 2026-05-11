import { useState, useRef } from 'react';
import WeatherCard from './WeatherCard';

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Georgia', serif;
    background: #f0ede8;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .app {
    width: 100%;
    max-width: 480px;
    padding: 2rem;
  }

  h1 {
    font-size: 2rem;
    font-weight: normal;
    letter-spacing: -0.5px;
    color: #1a1a1a;
    margin-bottom: 1.5rem;
  }

  .search-wrapper {
    position: relative;
  }

  .search-input {
    width: 100%;
    padding: 14px 18px;
    font-size: 16px;
    font-family: inherit;
    border: 1.5px solid #c8c4bc;
    border-radius: 12px;
    background: #fff;
    color: #1a1a1a;
    outline: none;
    transition: border-color 0.2s;
  }

  .search-input:focus {
    border-color: #1a1a1a;
  }

  .suggestions {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    right: 0;
    background: #fff;
    border: 1.5px solid #c8c4bc;
    border-radius: 12px;
    overflow: hidden;
    z-index: 10;
    box-shadow: 0 8px 24px rgba(0,0,0,0.08);
  }

  .suggestion-item {
    padding: 12px 18px;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background 0.15s;
    border-bottom: 1px solid #f0ede8;
  }

  .suggestion-item:last-child {
    border-bottom: none;
  }

  .suggestion-item:hover {
    background: #f7f5f2;
  }

  .suggestion-name {
    font-size: 15px;
    color: #1a1a1a;
  }

  .suggestion-country {
    font-size: 13px;
    color: #999;
  }

  .search-btn {
    width: 100%;
    margin-top: 12px;
    padding: 14px;
    font-size: 15px;
    font-family: inherit;
    background: #1a1a1a;
    color: #fff;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    letter-spacing: 0.3px;
    transition: background 0.2s;
  }

  .search-btn:hover {
    background: #333;
  }
`;

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const debounceTimer = useRef(null);

  async function fetchSuggestions(value) {
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(async () => {
      if (value.length < 2) { setSuggestions([]); return; }
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${value}&count=5`
      );
      const data = await res.json();
      setSuggestions(data.results || []);
    }, 300);
  }

  function selectCity(place) {
    setCity(place.name);
    setSuggestions([]);
  }

  async function fetchWeather() {
    if (!city) return;
    setLoading(true);
    setSuggestions([]);

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    );
    const geoData = await geoRes.json();
    const { latitude, longitude, name } = geoData.results[0];
    setCity(name);

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,windspeed_10m`
    );
    const data = await res.json();
    setWeather(data.current);
    setLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') fetchWeather();
  }

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <h1>Weather</h1>

        <div className="search-wrapper">
          <input
            className="search-input"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              fetchSuggestions(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search a city..."
          />

          {suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((place) => (
                <div
                  key={place.id}
                  className="suggestion-item"
                  onClick={() => selectCity(place)}
                >
                  <span className="suggestion-name">{place.name}</span>
                  <span className="suggestion-country">{place.country}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="search-btn" onClick={fetchWeather}>
          {loading ? 'Loading...' : 'Get Weather'}
        </button>

        <WeatherCard weather={weather} city={city} />
      </div>
    </>
  );
}

export default App;