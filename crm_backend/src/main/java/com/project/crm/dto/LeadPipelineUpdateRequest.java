package com.project.crm.dto;

import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class LeadPipelineUpdateRequest {

    @NotNull
    private LeadStage stage;

    @NotNull
    private LeadPriority priority;

    private LocalDateTime nextFollowUpAt;

    @DecimalMin(value = "0.0", inclusive = true)
    @Digits(integer = 12, fraction = 2)
    private BigDecimal estimatedValue;

    @Positive
    private Long interestedPropertyId;

    public LeadStage getStage() { return stage; }
    public void setStage(LeadStage stage) { this.stage = stage; }

    public LeadPriority getPriority() { return priority; }
    public void setPriority(LeadPriority priority) { this.priority = priority; }

    public LocalDateTime getNextFollowUpAt() { return nextFollowUpAt; }
    public void setNextFollowUpAt(LocalDateTime nextFollowUpAt) { this.nextFollowUpAt = nextFollowUpAt; }

    public BigDecimal getEstimatedValue() { return estimatedValue; }
    public void setEstimatedValue(BigDecimal estimatedValue) { this.estimatedValue = estimatedValue; }

    public Long getInterestedPropertyId() { return interestedPropertyId; }
    public void setInterestedPropertyId(Long interestedPropertyId) { this.interestedPropertyId = interestedPropertyId; }
}
