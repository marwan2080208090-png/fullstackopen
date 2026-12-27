# Part 2 - Communicating with server

- `courseinfo` - exercises 2.1-2.5 (course contents, modules, total)
- `phonebook` - exercises 2.6-2.17 (forms, axios, json-server, effects, error handling, styling)
- `countries` - exercises 2.18-2.20 (REST Countries API, search, show details, OpenWeatherMap weather)

Run the phonebook against a local json-server: `npx json-server --port 3001 db.json`
The countries app reads the OpenWeatherMap key from `VITE_SOME_KEY` (see `countries/.env.example`).
