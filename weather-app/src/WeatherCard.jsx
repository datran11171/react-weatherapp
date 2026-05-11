function WeatherCard({ weather, city }) {
    if (!weather) return null;

    return (
        <div className="weather-card">
            <h2>Current Temperature at {city} </h2>
            <p className="temp">
                {weather.temperature_2m}°C
            </p>
        </div>
    );
}

export default WeatherCard
