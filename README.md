# WeatherPro Spring Boot Application

## Project Overview
WeatherPro is a modern, responsive web application that provides real-time weather information, hourly forecasts, and 3-day future forecasts for locations worldwide. It features location searching with autocomplete, GPS-based weather fetching, and a dynamic UI.

This project has been migrated from a plain HTML/JS frontend to a Java Spring Boot MVC application. The backend now acts as a secure proxy to the WeatherAPI, hiding the API key and handling exceptions globally.

## Features
- **Real-time Weather Data**: Current temperature, conditions, humidity, and wind speed.
- **Hourly Forecast**: 24-hour horizontal scrolling forecast.
- **Daily Forecast**: Multi-day forecast with temperature range bars.
- **Interactive Map**: Quick access to predefined locations globally.
- **Responsive Design**: Custom pure CSS design with fluid animations.
- **Secure Backend Integration**: Weather API requests are securely proxied through a Java Spring Boot backend, hiding API keys.
- **Cloud Ready**: Complete with Dockerfile, `health` endpoint, and Render deployment configurations.

## Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla), FontAwesome, Chart.js.
- **Backend**: Java 21, Spring Boot 3.3.1 (Spring MVC, Thymeleaf).
- **External API**: [WeatherAPI](https://www.weatherapi.com/)
- **Deployment**: Docker, Render.

## Setup Instructions

1. **Prerequisites**: Ensure you have Java 21 and Maven installed.
2. **API Key**: 
   - Get a free API key from [WeatherAPI.com](https://www.weatherapi.com/).
   - Open `src/main/resources/application.properties` and replace the `weather.api.key` value if needed.

## API Flow
1. **Frontend Request**: The JS frontend calls the local Spring Boot API (e.g., `GET /api/weather?city=London` and `GET /api/weather/search?query=London`).
2. **Spring Boot Controller**: `WeatherController` receives the request.
3. **Spring Boot Service**: `WeatherService` constructs the URL with the secure API key and fetches data using `RestTemplate`.
4. **Data Mapping**: JSON response is strongly typed and mapped directly to `WeatherResponse` or `SearchLocationDTO` nested objects for data integrity.
5. **External API**: Request is sent to `api.weatherapi.com`.
6. **Response**: DTOs are passed back to the frontend and safely rendered in the UI using secure DOM element creation. Errors are caught by `GlobalExceptionHandler`.

Additionally, a basic health check endpoint is provided: `GET /health` which returns `{"status":"UP"}`.

## How to Run Locally

Open your terminal in the project root directory and run:

```bash
mvn spring-boot:run
```

Once the application has started, open your browser and navigate to:
[http://localhost:8082/](http://localhost:8082/)

## Future Improvements & MySQL Integration
The architecture is prepared for seamless backend enhancements:
- **Database**: Add `spring-boot-starter-data-jpa` and a MySQL driver. 
- **Tables**: Future integrations can include `users`, `favorite_locations`, and `weather_history`. This is achievable simply by adding the corresponding JPA Entities and Repositories in a new `repository` package, isolating them from the `controller` and `dto` layers.
- **Caching**: Implement caching (e.g., Redis or Spring Cache) for frequent API queries to reduce external API hits.

## Deployment Instructions

### Docker
1. Build the Docker image:
   ```bash
   docker build -t weather-app .
   ```
2. Run the Docker container:
   ```bash
   docker run -p 8080:8080 -e WEATHER_API_KEY="your_api_key_here" weather-app
   ```

### Render Deployment
This project is fully ready for deployment on [Render.com](https://render.com).
1. Connect your GitHub repository to a new Render **Web Service**.
2. Select **Docker** as the Runtime environment.
3. Add an Environment Variable:
   - Key: `WEATHER_API_KEY`
   - Value: `your_api_key_here`
4. Render will automatically detect the `Dockerfile` and dynamically bind the `$PORT` environment variable to the application.
