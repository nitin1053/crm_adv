package com.project.crm.service;

import com.project.crm.dto.PropertyViewingRequest;
import com.project.crm.dto.PropertyViewingResponse;
import com.project.crm.dto.PropertyViewingUpdateRequest;
import com.project.crm.model.Customer;
import com.project.crm.model.Property;
import com.project.crm.model.PropertyViewing;
import com.project.crm.model.ViewingStatus;
import com.project.crm.repo.CustomerRepository;
import com.project.crm.repo.PropertyRepository;
import com.project.crm.repo.PropertyViewingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PropertyViewingService {

    private final PropertyViewingRepository viewingRepository;
    private final PropertyRepository propertyRepository;
    private final CustomerRepository customerRepository;

    public PropertyViewingService(
            PropertyViewingRepository viewingRepository,
            PropertyRepository propertyRepository,
            CustomerRepository customerRepository) {
        this.viewingRepository = viewingRepository;
        this.propertyRepository = propertyRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<PropertyViewingResponse> getViewingsForProperty(Long propertyId) {
        if (!propertyRepository.existsById(propertyId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found");
        }
        return viewingRepository.findAllForProperty(propertyId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public PropertyViewingResponse scheduleViewing(PropertyViewingRequest request) {
        if (!request.getScheduledAt().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Viewing must be scheduled in the future");
        }

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found"));
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        PropertyViewing viewing = new PropertyViewing(property, customer, request.getScheduledAt());
        viewing.setNotes(request.getNotes());
        return toResponse(viewingRepository.save(viewing));
    }

    @Transactional
    public PropertyViewingResponse updateViewing(Long id, PropertyViewingUpdateRequest request) {
        PropertyViewing viewing = viewingRepository.findWithRelationsById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Viewing not found"));

        viewing.setStatus(request.getStatus());
        if (request.hasFeedback()) {
            viewing.setFeedback(request.getFeedback());
        }
        if (request.hasRating()) {
            viewing.setRating(request.getRating());
        }
        viewing.setCompletedAt(request.getStatus() == ViewingStatus.COMPLETED
                ? (viewing.getCompletedAt() == null ? LocalDateTime.now() : viewing.getCompletedAt())
                : null);

        return toResponse(viewingRepository.save(viewing));
    }

    private PropertyViewingResponse toResponse(PropertyViewing viewing) {
        Property property = viewing.getProperty();
        Customer customer = viewing.getCustomer();

        PropertyViewingResponse response = new PropertyViewingResponse();
        response.setId(viewing.getId());
        response.setPropertyId(property.getId());
        response.setPropertyTitle(property.getTitle());
        response.setPropertyAddress(property.getAddress() + ", " + property.getCity() + ", " + property.getState());
        response.setCustomerId(customer.getId());
        response.setCustomerName(customer.getFirstName() + " " + customer.getLastName());
        response.setCustomerEmail(customer.getEmail());
        response.setScheduledAt(viewing.getScheduledAt());
        response.setCompletedAt(viewing.getCompletedAt());
        response.setNotes(viewing.getNotes());
        response.setFeedback(viewing.getFeedback());
        response.setRating(viewing.getRating());
        response.setStatus(viewing.getStatus());
        response.setCreatedAt(viewing.getCreatedAt());
        response.setUpdatedAt(viewing.getUpdatedAt());
        return response;
    }
}
