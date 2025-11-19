import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  Wind,
  Droplet,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Loader2,
  AlertCircle
} from 'lucide-react';

// Free API key from OpenWeatherMap
const apiKey = "982e66b57142443ebf9b5355ab0df4a4";
// -------------------------

const apiUrl = "https://api.openweathermap.org/data/2.5/weather";

/**
 * Helper function to get a weather icon based on the weather condition.
 * @param {string} condition - The main weather condition (e.g., "Clear", "Clouds").
 * @returns {React.ReactElement} - A Lucide icon component.
 */
const getWeatherIcon = (condition) => {
  switch (condition) {
    case 'Clear':
      return <Sun size={80} className="text-yellow-300" />;
    case 'Clouds':
      return <Cloud size={80} className="text-gray-300" />;
    case 'Rain':
    case 'Drizzle':
      return <CloudRain size={80} className="text-blue-300" />;
    case 'Thunderstorm':
      return <CloudLightning size={80} className="text-yellow-400" />;
    case 'Snow':
      return <CloudSnow size={80} className="text-white" />;
    case 'Mist':
    case 'Smoke':
    case 'Haze':
    case 'Dust':
    case 'Fog':
    case 'Sand':
    case 'Ash':
    case 'Squall':
    case 'Tornado':
      return <Wind size={80} className="text-gray-400" />;
    default:
      return <Cloud size={80} className="text-gray-300" />;
  }
};

/**
 * The main Weather App component.
 */
function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetches weather data from the API for a given city.
   * @param {string} cityName - The name of the city to search for.
   */
  const fetchWeather = async (cityName) => {
    if (apiKey === "YOUR_API_KEY_HERE") {
      setError("Please add your OpenWeatherMap API key to the code.");
      return;
    }
    
    setLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const response = await fetch(`${apiUrl}?q=${cityName}&appid=${apiKey}&units=metric`);
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Invalid API Key. Please check your key.");
        }
        if (response.status === 404) {
          throw new Error("City not found.");
        } else if (response.status === 429) {
          throw new Error("API limit exceeded. Please try again later.");
        } else {
          throw new Error("Could not fetch weather data.");
        }
      }

      const data = await response.json();
      
      // Successfully set weather data
      setWeatherData({
        name: data.name,
        country: data.sys.country,
        temperature: Math.round(data.main.temp),
        condition: data.weather[0].main,
        conditionDescription: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed),
        icon: getWeatherIcon(data.weather[0].main),
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles the search form submission.
   * @param {React.FormEvent} e - The form event.
   */
  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim()) {
      fetchWeather(city.trim());
    }
  };

  // Fetch weather for a default city on initial load
  useEffect(() => {
    fetchWeather('London');
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 p-4 font-sans">
      <div className="w-full max-w-md p-6 bg-white/20 backdrop-blur-lg rounded-xl shadow-2xl text-white border border-white/30">
        
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex w-full mb-6">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name..."
            className="flex-grow p-3 text-lg text-gray-800 bg-white/80 rounded-l-lg border-none outline-none placeholder-gray-500 transition-all focus:bg-white"
          />
          <button
            type="submit"
            className="p-3 bg-blue-600 rounded-r-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : <Search />}
          </button>
        </form>

        {/* Content Area: Loading, Error, or Weather Data */}
        <div className="flex flex-col items-center text-center h-80 justify-center">
          {loading && (
            <Loader2 size={60} className="animate-spin text-white" />
          )}
          
          {error && (
            <div className="flex flex-col items-center gap-2">
              <AlertCircle size={40} className="text-red-300" />
              <p className="text-lg">{error}</p>
            </div>
          )}

          {weatherData && !loading && !error && (
            <div className="animate-fade-in w-full">
              {/* City Name */}
              <div className="flex items-center justify-center gap-2 mb-2">
                <MapPin size={24} />
                <h2 className="text-3xl font-semibold">{weatherData.name}, {weatherData.country}</h2>
              </div>

              {/* Weather Icon */}
              <div className="my-4">
                {weatherData.icon}
              </div>

              {/* Temperature */}
              <h1 className="text-7xl font-bold mb-2">{weatherData.temperature}°C</h1>
              
              {/* Weather Condition */}
              <p className="text-2xl capitalize mb-6">{weatherData.conditionDescription}</p>

              {/* Details: Humidity and Wind Speed */}
              <div className="flex justify-around w-full bg-white/20 p-4 rounded-lg">
                <div className="flex items-center gap-2">
                  <Droplet size={20} />
                  <div>
                    <p className="text-lg font-semibold">{weatherData.humidity}%</p>
                    <p className="text-sm">Humidity</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wind size={20} />
                  <div>
                    <p className="text-lg font-semibold">{weatherData.windSpeed} km/h</p>
                    <p className="text-sm">Wind Speed</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;