package com.project.crm.service.impl;

import com.project.crm.dto.CustomerDTO;
import com.project.crm.dto.CustomerRequest;
import com.project.crm.dto.CustomerResponse;
import com.project.crm.dto.LeadPipelineStatsResponse;
import com.project.crm.dto.LeadPipelineUpdateRequest;
import com.project.crm.model.Customer;
import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;
import com.project.crm.model.Property;
import com.project.crm.repo.CustomerRepository;
import com.project.crm.repo.PropertyRepository;
import com.project.crm.service.CustomerService;
import jakarta.persistence.EntityNotFoundException;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;


@Service
@Transactional
public class CustomerServiceImpl implements CustomerService {


    private final ModelMapper mapper;

    private final CustomerRepository repo;

    private final PropertyRepository propertyRepository;

    @Autowired
    public CustomerServiceImpl(CustomerRepository repo, ModelMapper mapper, PropertyRepository propertyRepository) {
        this.repo=repo;
        this.mapper=mapper;
        this.propertyRepository=propertyRepository;
    }

    private CustomerResponse toResponse(Customer c){
        CustomerResponse r=new CustomerResponse();
        r.id=c.getId();
        r.firstName= c.getFirstName();
        r.lastName= c.getLastName();
        r.email=c.getEmail();
        r.phone=c.getPhone();
        r.company=c.getCompany();
        r.notes=c.getNotes();
        r.leadStage=c.getLeadStage() == null ? LeadStage.NEW : c.getLeadStage();
        r.leadPriority=c.getLeadPriority() == null ? LeadPriority.NORMAL : c.getLeadPriority();
        r.nextFollowUpAt=c.getNextFollowUpAt();
        r.estimatedValue=c.getEstimatedValue();
        r.leadSource=c.getLeadSource();
        if (c.getInterestedProperty() != null) {
            r.interestedPropertyId=c.getInterestedProperty().getId();
            r.interestedPropertyTitle=c.getInterestedProperty().getTitle();
        }
        r.createdAt=c.getCreatedAt();
        r.updatedAt=c.getUpdatedAt();
        return r;

    }

    @Override
    public CustomerResponse create(CustomerRequest req){
        Customer c=new Customer();
        c.setFirstName(req.firstName);
        c.setLastName(req.lastName);
        c.setEmail(req.email);
        c.setPhone(req.phone);
        c.setCompany(req.company);
        c.setNotes(req.notes);
        c.setLeadSource(req.leadSource);
        c.setLeadStage(req.leadStage == null ? LeadStage.NEW : req.leadStage);
        c.setLeadPriority(req.leadPriority == null ? LeadPriority.NORMAL : req.leadPriority);
        c.setNextFollowUpAt(req.nextFollowUpAt);
        c.setEstimatedValue(req.estimatedValue);
        if (req.interestedPropertyId != null) {
            Property property = propertyRepository.findById(req.interestedPropertyId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found"));
            c.setInterestedProperty(property);
        }
        return toResponse(repo.save(c));
    }

    @Override
    public Page<CustomerResponse> list(Pageable pageable) {
        return repo.findAll(pageable).map(this::toResponse);
    }



    @Override
    public CustomerResponse get(Long id){
        return repo.findById(id).map(this::toResponse)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));
    }


    @Override
    public CustomerResponse updateCustomer(Long id, CustomerRequest request){
        Customer existing=repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id : "+ id));


//        update field

        existing.setFirstName(request.firstName);
        existing.setLastName(request.lastName);
        existing.setEmail(request.email);
        existing.setPhone(request.phone);
        existing.setCompany(request.company);
        existing.setNotes(request.notes);
        existing.setLeadSource(request.leadSource);

        existing.setUpdatedAt(LocalDateTime.now());

        Customer saved =repo.save(existing);
        return toResponse(saved);
    }

    @Override
    public void deleteCustomer(Long id) {
        Customer existing=repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: "+id));
        repo.delete(existing);
    }




//    ----->
    private CustomerDTO convertToDTO(Customer customer){
        CustomerDTO dto=new CustomerDTO();
        dto.setId(customer.getId());
        dto.setFirstName(customer.getFirstName());
        dto.setLastName(customer.getLastName());
        dto.setEmail(customer.getEmail());
        dto.setPhone(customer.getPhone());
        dto.setCompany(customer.getCompany());
        dto.setNotes(customer.getNotes());
        dto.setLeadStage(customer.getLeadStage() == null ? LeadStage.NEW : customer.getLeadStage());
        dto.setLeadPriority(customer.getLeadPriority() == null ? LeadPriority.NORMAL : customer.getLeadPriority());
        dto.setNextFollowUpAt(customer.getNextFollowUpAt());
        dto.setEstimatedValue(customer.getEstimatedValue());
        dto.setLeadSource(customer.getLeadSource());
        if (customer.getInterestedProperty() != null) {
            dto.setInterestedPropertyId(customer.getInterestedProperty().getId());
        }
        dto.setCreatedAt(customer.getCreatedAt());
        dto.setUpdatedAt(customer.getUpdatedAt());

        return dto;
    }

    private CustomerDTO convertPipelineToDTO(Customer customer) {
        CustomerDTO dto = convertToDTO(customer);
        if (customer.getInterestedProperty() != null) {
            dto.setInterestedPropertyTitle(customer.getInterestedProperty().getTitle());
        }
        return dto;
    }



//    @Override
//    public Page<CustomerDTO> getAllCustomers(int page, int size) {
//        Pageable pageable= PageRequest.of(page,size, Sort.by("id").descending());
//        return repo.findAll(pageable)
//                .map(this::convertToDTO);
//    }

//    ---> alternative

    public Page<CustomerDTO> getAllCustomers(int page, int size,String sortBy,String sortDir) {
        Sort sort=sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size,sort);
        return repo.findAll(pageable)
                .map(this::convertToDTO); // convert entity → DTO
    }







    @Override
//    public List<CustomerDTO> getAllCustomers() {
//        List<Customer> customers = repo.findAll();
//
//        return customers.stream()
//                .map(c -> new CustomerDTO(
//                        c.getId(),
//                        c.getFirstName(),
//                        c.getLastName(),
//                        c.getEmail(),
//                        c.getPhone(),
//                        c.getCompany(),
//                        c.getNotes()
//                ))
//                .collect(Collectors.toList());
//    }
    public List<CustomerDTO> getAllCustomers(){
        return repo.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();

    }

    @Override
    @Transactional(readOnly = true)
    public Page<CustomerDTO> getPipelineLeads(
            String search, LeadStage stage, LeadPriority priority, int page, int size) {
        int boundedPage = Math.max(page, 0);
        int boundedSize = Math.min(Math.max(size, 1), 100);
        String normalizedSearch = search == null || search.isBlank() ? null : search.trim();
        Pageable pageable = PageRequest.of(
                boundedPage,
                boundedSize,
                Sort.by(Sort.Order.desc("updatedAt"), Sort.Order.asc("id")));
        return repo.findPipelineLeads(normalizedSearch, stage, priority, pageable)
                .map(this::convertPipelineToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public LeadPipelineStatsResponse getPipelineStats() {
        Map<LeadStage, Long> counts = new EnumMap<>(LeadStage.class);
        Map<LeadStage, BigDecimal> values = new EnumMap<>(LeadStage.class);
        for (LeadStage stage : LeadStage.values()) {
            counts.put(stage, 0L);
            values.put(stage, BigDecimal.ZERO);
        }

        long totalLeads = 0;
        for (Object[] row : repo.countPipelineLeadsByStage()) {
            LeadStage stage = (LeadStage) row[0];
            long count = (Long) row[1];
            BigDecimal stageValue = (BigDecimal) row[2];
            LeadStage resolvedStage = stage == null ? LeadStage.NEW : stage;
            counts.merge(resolvedStage, count, Long::sum);
            values.merge(resolvedStage, stageValue == null ? BigDecimal.ZERO : stageValue, BigDecimal::add);
            totalLeads += count;
        }

        List<LeadStage> closedStages = List.of(LeadStage.WON, LeadStage.LOST);
        LeadPipelineStatsResponse response = new LeadPipelineStatsResponse();
        response.setStageCounts(counts);
        response.setStageValues(values);
        response.setTotalLeads(totalLeads);
        response.setOverdueFollowUps(repo.countOverdueFollowUps(LocalDateTime.now(), closedStages));
        long closedCount = counts.get(LeadStage.WON) + counts.get(LeadStage.LOST);
        BigDecimal conversionRate = closedCount == 0
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(counts.get(LeadStage.WON))
                        .multiply(BigDecimal.valueOf(100))
                        .divide(BigDecimal.valueOf(closedCount), 1, RoundingMode.HALF_UP);
        response.setConversionRate(conversionRate);
        BigDecimal value = repo.sumOpenPipelineValue(closedStages);
        response.setOpenPipelineValue(value == null ? BigDecimal.ZERO : value);
        return response;
    }

    @Override
    public CustomerDTO updateLeadPipeline(Long customerId, LeadPipelineUpdateRequest request) {
        Customer customer = repo.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        customer.setLeadStage(request.getStage());
        customer.setLeadPriority(request.getPriority());
        customer.setNextFollowUpAt(request.getNextFollowUpAt());
        customer.setEstimatedValue(request.getEstimatedValue());
        if (request.getInterestedPropertyId() == null) {
            customer.setInterestedProperty(null);
        } else {
            Property property = propertyRepository.findById(request.getInterestedPropertyId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found"));
            customer.setInterestedProperty(property);
        }

        return convertToDTO(repo.save(customer));
    }

//    ---> Atlternative
//public List<CustomerDTO> getAllCustomers() {
//    return customerRepository.findAll().stream()
//            .map(customerMapper::toDto)
//            .toList();
//}



}
