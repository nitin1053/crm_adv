package com.project.crm.controller;

import com.project.crm.dto.PropertyViewingRequest;
import com.project.crm.dto.PropertyViewingResponse;
import com.project.crm.dto.PropertyViewingUpdateRequest;
import com.project.crm.service.PropertyViewingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/viewings")
@PreAuthorize("hasAnyRole('MANAGER', 'ADMIN')")
public class PropertyViewingController {

    private final PropertyViewingService viewingService;

    public PropertyViewingController(PropertyViewingService viewingService) {
        this.viewingService = viewingService;
    }

    @GetMapping
    public ResponseEntity<List<PropertyViewingResponse>> getViewingsForProperty(
            @RequestParam Long propertyId) {
        return ResponseEntity.ok(viewingService.getViewingsForProperty(propertyId));
    }

    @PostMapping
    public ResponseEntity<PropertyViewingResponse> scheduleViewing(
            @Valid @RequestBody PropertyViewingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(viewingService.scheduleViewing(request));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<PropertyViewingResponse> updateViewing(
            @PathVariable Long id,
            @Valid @RequestBody PropertyViewingUpdateRequest request) {
        return ResponseEntity.ok(viewingService.updateViewing(id, request));
    }
}
