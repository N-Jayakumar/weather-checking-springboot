package com.weather.controller;

import com.weather.dto.SearchLocationDTO;
import com.weather.dto.WeatherResponse;
import com.weather.service.WeatherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@RequestMapping("/api/weather")
@CrossOrigin(origins = "*") // Allows the frontend to make requests if hosted separately, though here they are served together
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping
    public ResponseEntity<WeatherResponse> getForecast(@RequestParam("city") String city, 
                                              @RequestParam(value = "days", defaultValue = "3") int days) {
        WeatherResponse response = weatherService.getForecast(city, days);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<SearchLocationDTO[]> searchLocations(@RequestParam("query") String query) {
        SearchLocationDTO[] response = weatherService.searchLocations(query);
        return ResponseEntity.ok(response);
    }
}
