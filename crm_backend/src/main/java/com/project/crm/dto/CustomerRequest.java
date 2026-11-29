package com.project.crm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;

import java.math.BigDecimal;
import java.time.LocalDateTime;
public class CustomerRequest {

    @NotBlank
    public String firstName;


//    @NotBlank
    public String lastName;


    @Email
    public String email;


    public String phone;

    public String company;


    public String notes;

    @Size(max = 120)
    public String leadSource;

    public LeadStage leadStage;

    public LeadPriority leadPriority;

    public LocalDateTime nextFollowUpAt;

    @jakarta.validation.constraints.DecimalMin(value = "0.0", inclusive = true)
    @jakarta.validation.constraints.Digits(integer = 12, fraction = 2)
    public BigDecimal estimatedValue;

    @jakarta.validation.constraints.Positive
    public Long interestedPropertyId;

}
