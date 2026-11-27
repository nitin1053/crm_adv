package com.project.crm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class PropertyImageRequest {

    @NotBlank
    @Size(max = 2048)
    @Pattern(regexp = "^https://[^\\s]+$", message = "Image URL must use HTTPS")
    private String imageUrl;

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
