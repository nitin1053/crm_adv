package com.project.crm.service;

import com.project.crm.dto.LeadPipelineStatsResponse;
import com.project.crm.dto.LeadPipelineUpdateRequest;
import com.project.crm.model.Customer;
import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;
import com.project.crm.repo.CustomerRepository;
import com.project.crm.repo.PropertyRepository;
import com.project.crm.service.impl.CustomerServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CustomerLeadPipelineTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private PropertyRepository propertyRepository;

    private CustomerServiceImpl customerService;

    @BeforeEach
    void setUp() {
        customerService = new CustomerServiceImpl(customerRepository, new org.modelmapper.ModelMapper(), propertyRepository);
    }

    @Test
    void pipelineStatsAggregateLeadStagesAndOpenValue() {
        when(customerRepository.countPipelineLeadsByStage()).thenReturn(List.of(
                new Object[]{LeadStage.VIEWING, 2L, new BigDecimal("325000.00")},
                new Object[]{LeadStage.WON, 1L, new BigDecimal("500000.00")},
                new Object[]{LeadStage.LOST, 1L, BigDecimal.ZERO}
        ));
        when(customerRepository.countOverdueFollowUps(any(LocalDateTime.class), any()))
                .thenReturn(3L);
        when(customerRepository.sumOpenPipelineValue(any()))
                .thenReturn(new BigDecimal("325000.00"));

        LeadPipelineStatsResponse stats = customerService.getPipelineStats();

        assertEquals(4, stats.getTotalLeads());
        assertEquals(3, stats.getOverdueFollowUps());
        assertEquals(new BigDecimal("50.0"), stats.getConversionRate());
        assertEquals(new BigDecimal("325000.00"), stats.getOpenPipelineValue());
        assertEquals(2L, stats.getStageCounts().get(LeadStage.VIEWING));
        assertEquals(new BigDecimal("325000.00"), stats.getStageValues().get(LeadStage.VIEWING));
    }

    @Test
    void pipelineUpdatePersistsStagePriorityAndFollowUp() {
        Customer customer = new Customer();
        customer.setId(42L);
        when(customerRepository.findById(42L)).thenReturn(Optional.of(customer));
        when(customerRepository.save(any(Customer.class))).thenAnswer(invocation -> invocation.getArgument(0));

        LeadPipelineUpdateRequest request = new LeadPipelineUpdateRequest();
        request.setStage(LeadStage.QUALIFIED);
        request.setPriority(LeadPriority.HIGH);
        request.setNextFollowUpAt(LocalDateTime.of(2026, 12, 1, 10, 30));
        request.setEstimatedValue(new BigDecimal("450000.00"));

        customerService.updateLeadPipeline(42L, request);

        assertEquals(LeadStage.QUALIFIED, customer.getLeadStage());
        assertEquals(LeadPriority.HIGH, customer.getLeadPriority());
        assertEquals(request.getNextFollowUpAt(), customer.getNextFollowUpAt());
        assertEquals(new BigDecimal("450000.00"), customer.getEstimatedValue());
        verify(customerRepository).save(customer);
    }
}
