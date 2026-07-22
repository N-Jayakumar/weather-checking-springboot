package com.weather.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SearchLocationDTO {
    private String name;
    private String region;
    private String country;
    private Double lat;
    private Double lon;
}
