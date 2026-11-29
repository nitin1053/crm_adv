package com.project.crm.dto;

import com.project.crm.model.ViewingStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class PropertyViewingUpdateRequest {

    @NotNull
    private ViewingStatus status;

    @Size(max = 2000)
    private String feedback;
    private boolean feedbackProvided;

    @Min(1)
    @Max(5)
    private Integer rating;
    private boolean ratingProvided;

    public ViewingStatus getStatus() { return status; }
    public void setStatus(ViewingStatus status) { this.status = status; }

    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) {
        this.feedback = feedback;
        this.feedbackProvided = true;
    }

    public boolean hasFeedback() { return feedbackProvided; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) {
        this.rating = rating;
        this.ratingProvided = true;
    }

    public boolean hasRating() { return ratingProvided; }
}
