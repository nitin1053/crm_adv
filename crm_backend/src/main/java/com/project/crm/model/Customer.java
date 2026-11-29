package com.project.crm.model;


import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "customers", indexes = {
        @Index(name = "idx_customer_pipeline_stage_priority", columnList = "lead_stage, lead_priority"),
        @Index(name = "idx_customer_next_follow_up", columnList = "next_follow_up_at")
})
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String firstName;

//    @NotBlank
    @Column(nullable = false)
    private String LastName;

    @Email
    @Column(unique = true)
    private String email;

    private String phone;

    private String company;

    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "lead_stage", length = 32)
    private LeadStage leadStage = LeadStage.NEW;

    @Enumerated(EnumType.STRING)
    @Column(name = "lead_priority", length = 32)
    private LeadPriority leadPriority = LeadPriority.NORMAL;

    private LocalDateTime nextFollowUpAt;

    @Column(precision = 14, scale = 2)
    private BigDecimal estimatedValue;

    @Column(length = 120)
    private String leadSource;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interested_property_id")
    private Property interestedProperty;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate(){
        if (leadStage == null) leadStage = LeadStage.NEW;
        if (leadPriority == null) leadPriority = LeadPriority.NORMAL;
        createdAt=updatedAt=LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate(){
        updatedAt=LocalDateTime.now();
    }


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return LastName;
    }

    public void setLastName(String lastName) {
        LastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCompany() {
        return company;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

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

    public Property getInterestedProperty() { return interestedProperty; }
    public void setInterestedProperty(Property interestedProperty) { this.interestedProperty = interestedProperty; }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
