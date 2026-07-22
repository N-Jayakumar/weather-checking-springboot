package com.weather.service;

import com.weather.dto.SearchLocationDTO;
import com.weather.dto.WeatherResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class WeatherService {

    private final RestTemplate restTemplate;

    @Value("${weather.api.key}")
    private String apiKey;

    @Value("${weather.api.base-url}")
    private String baseUrl;

    public WeatherService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public WeatherResponse getForecast(String query, int days) {
        String url = String.format("%s/forecast.json?key=%s&q=%s&days=%d&aqi=yes", baseUrl, apiKey, query, days);
        return restTemplate.getForObject(url, WeatherResponse.class);
    }

    public SearchLocationDTO[] searchLocations(String query) {
        String url = String.format("%s/search.json?key=%s&q=%s", baseUrl, apiKey, query);
        return restTemplate.getForObject(url, SearchLocationDTO[].class);
    }
}
