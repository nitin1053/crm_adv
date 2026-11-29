package com.project.crm.dto;

import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CustomerDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String company;
    private String notes;
    private LeadStage leadStage;
    private LeadPriority leadPriority;
    private LocalDateTime nextFollowUpAt;
    private BigDecimal estimatedValue;
    private String leadSource;
    private Long interestedPropertyId;
    private String interestedPropertyTitle;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // ✅ Constructors
    public CustomerDTO() {}

    public CustomerDTO(Long id, String firstName, String lastName, String email, String phone, String company, String notes) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.company = company;
        this.notes = notes;
    }

    // ✅ Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LeadStage getLeadStage() { return leadStage; }
    public void setLeadStage(LeadStage leadStage) { this.leadStage = leadStage; }

    public LeadPriority getLeadPriority() { return leadPriority; }
    public void setLeadPriority(LeadPriority leadPriority) { this.leadPriority = leadPriority; }

    public LocalDateTime getNextFollowUpAt() { return nextFollowUpAt; }
    public void setNextFollowUpAt(LocalDateTime nextFollowUpAt) { this.nextFollowUpAt = nextFollowUpAt; }

    public BigDecimal getEstimatedValue() { return estimatedValue; }
    public void setEstimatedValue(BigDecimal estimatedValue) { this.estimatedValue = estimatedValue; }

    public String getLeadSource() { return leadSource; }
    public void setLeadSource(String leadSource) { this.leadSource = leadSource; }

    public Long getInterestedPropertyId() { return interestedPropertyId; }
    public void setInterestedPropertyId(Long interestedPropertyId) { this.interestedPropertyId = interestedPropertyId; }

    public String getInterestedPropertyTitle() { return interestedPropertyTitle; }
    public void setInterestedPropertyTitle(String interestedPropertyTitle) { this.interestedPropertyTitle = interestedPropertyTitle; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
