package com.weather.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class WeatherResponse {
    private LocationDTO location;
    private CurrentDTO current;
    private ForecastDTO forecast;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class LocationDTO {
        private String name;
        private String region;
        private String country;
        private Double lat;
        private Double lon;
        private String localtime;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class CurrentDTO {
        @JsonProperty("temp_c")
        private Double tempC;
        @JsonProperty("feelslike_c")
        private Double feelslikeC;
        private ConditionDTO condition;
        private Integer humidity;
        @JsonProperty("pressure_mb")
        private Double pressureMb;
        @JsonProperty("wind_kph")
        private Double windKph;
        @JsonProperty("wind_dir")
        private String windDir;
        @JsonProperty("vis_km")
        private Double visKm;
        private Double uv;
        @JsonProperty("is_day")
        private Integer isDay;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ConditionDTO {
        private String text;
        private String icon;
        private Integer code;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ForecastDTO {
        private List<ForecastDayDTO> forecastday;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ForecastDayDTO {
        private String date;
        private DayDTO day;
        private AstroDTO astro;
        private List<HourDTO> hour;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DayDTO {
        @JsonProperty("mintemp_c")
        private Double mintempC;
        @JsonProperty("maxtemp_c")
        private Double maxtempC;
        @JsonProperty("daily_chance_of_rain")
        private Integer dailyChanceOfRain;
        private ConditionDTO condition;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class AstroDTO {
        private String sunrise;
        private String sunset;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class HourDTO {
        private String time;
        @JsonProperty("temp_c")
        private Double tempC;
        private ConditionDTO condition;
        @JsonProperty("chance_of_rain")
        private Integer chanceOfRain;
    }
}
