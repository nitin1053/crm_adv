package com.project.crm.repo;

import com.project.crm.model.Customer;
import com.project.crm.model.LeadPriority;
import com.project.crm.model.LeadStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.EntityGraph;

public interface CustomerRepository  extends JpaRepository<Customer,Long> {
    boolean existsByEmail(String email);

    @EntityGraph(attributePaths = "interestedProperty")
    @Query("""
            SELECT customer FROM Customer customer
            WHERE (:stage IS NULL OR customer.leadStage = :stage
                   OR (:stage = com.project.crm.model.LeadStage.NEW AND customer.leadStage IS NULL))
              AND (:priority IS NULL OR customer.leadPriority = :priority)
              AND (:search IS NULL OR
                   LOWER(CONCAT(COALESCE(customer.firstName, ''), ' ', COALESCE(customer.LastName, ''),
                                ' ', COALESCE(customer.email, ''), ' ', COALESCE(customer.company, '')))
                   LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<Customer> findPipelineLeads(
            @Param("search") String search,
            @Param("stage") LeadStage stage,
            @Param("priority") LeadPriority priority,
            Pageable pageable);

    @Query("SELECT customer.leadStage, COUNT(customer), COALESCE(SUM(customer.estimatedValue), 0) FROM Customer customer GROUP BY customer.leadStage")
    java.util.List<Object[]> countPipelineLeadsByStage();

    @Query("""
            SELECT COUNT(customer) FROM Customer customer
            WHERE customer.nextFollowUpAt < :dateTime
              AND (customer.leadStage IS NULL OR customer.leadStage NOT IN :excludedStages)
            """)
    long countOverdueFollowUps(
            @Param("dateTime") java.time.LocalDateTime dateTime,
            @Param("excludedStages") java.util.Collection<LeadStage> excludedStages);

    @Query("SELECT COALESCE(SUM(customer.estimatedValue), 0) FROM Customer customer WHERE customer.leadStage IS NULL OR customer.leadStage NOT IN :excludedStages")
    java.math.BigDecimal sumOpenPipelineValue(@Param("excludedStages") java.util.Collection<LeadStage> excludedStages);
}
