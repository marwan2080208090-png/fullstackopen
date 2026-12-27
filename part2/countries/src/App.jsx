import { useEffect, useState } from 'react'
import axios from 'axios'

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)
  const apiKey = import.meta.env.VITE_SOME_KEY

  useEffect(() => {
    if (!capital) {
      return
    }
    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?q=${capital}&units=metric&appid=${apiKey}`
      )
      .then((response) => setWeather(response.data))
      .catch(() => setWeather(null))
  }, [capital, apiKey])

  if (!weather) {
    return null
  }

  return (
    <div>
      <h2>Weather in {capital}</h2>
      <p>temperature {weather.main.temp} Celsius</p>
      <img
        src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
        alt="weather icon"
      />
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

const CountryDetails = ({ country }) => (
  <div>
    <h1>{country.name.common}</h1>
    <p>capital {country.capital?.join(', ')}</p>
    <p>area {country.area}</p>
    <h2>languages</h2>
    <ul>
      {Object.values(country.languages || {}).map((language) => (
        <li key={language}>{language}</li>
      ))}
    </ul>
    <img src={country.flags.png} alt={`flag of ${country.name.common}`} width="150" />
    <Weather capital={country.capital?.[0]} />
  </div>
)

const CountryList = ({ countries, onShow }) => (
  <ul>
    {countries.map((country) => (
      <li key={country.cca3}>
        {country.name.common} <button onClick={() => onShow(country)}>show</button>
      </li>
    ))}
  </ul>
)

const App = () => {
  const [query, setQuery] = useState('')
  const [countries, setCountries] = useState([])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => setCountries(response.data))
  }, [])

  const matches = countries.filter((country) =>
    country.name.common.toLowerCase().includes(query.toLowerCase())
  )

  const renderResult = () => {
    if (!query) {
      return null
    }
    if (selected) {
      return <CountryDetails country={selected} />
    }
    if (matches.length > 10) {
      return <p>Too many matches, specify another filter</p>
    }
    if (matches.length === 1) {
      return <CountryDetails country={matches[0]} />
    }
    return <CountryList countries={matches} onShow={setSelected} />
  }

  return (
    <div>
      find countries{' '}
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setSelected(null)
        }}
      />
      {renderResult()}
    </div>
  )
}

export default App
