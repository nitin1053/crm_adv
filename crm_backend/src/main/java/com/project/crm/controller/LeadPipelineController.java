package com.project.crm.controller;

import com.project.crm.dto.CustomerDTO;
import com.project.crm.dto.LeadPipelineStatsResponse;
import com.project.crm.dto.LeadPipelineUpdateRequest;
import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;
import com.project.crm.service.CustomerService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@Validated
@RequestMapping("/api/pipeline")
@PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
public class LeadPipelineController {

    private final CustomerService customerService;

    public LeadPipelineController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public ResponseEntity<Page<CustomerDTO>> getLeads(
            @RequestParam(required = false) @Size(max = 120) String search,
            @RequestParam(required = false) LeadStage stage,
            @RequestParam(required = false) LeadPriority priority,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "100") @Min(1) @Max(100) int size) {
        return ResponseEntity.ok(customerService.getPipelineLeads(search, stage, priority, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<LeadPipelineStatsResponse> getStats() {
        return ResponseEntity.ok(customerService.getPipelineStats());
    }

    @PatchMapping("/{customerId}")
    public ResponseEntity<CustomerDTO> updateLead(
            @PathVariable @Min(1) Long customerId,
            @Valid @RequestBody LeadPipelineUpdateRequest request) {
        return ResponseEntity.ok(customerService.updateLeadPipeline(customerId, request));
    }
}
