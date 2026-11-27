package com.project.crm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CustomerResponse {


    public Long id;
    public String firstName;
    public String lastName;
    public String email;
    public String phone;
    public String company;
    public String notes;
    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;
    public LeadStage leadStage;
    public LeadPriority leadPriority;
    public LocalDateTime nextFollowUpAt;
    public BigDecimal estimatedValue;
    public String leadSource;
    public Long interestedPropertyId;
    public String interestedPropertyTitle;

}
