package com.project.crm.repo;

import com.project.crm.model.PropertyViewing;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PropertyViewingRepository extends JpaRepository<PropertyViewing, Long> {

    @EntityGraph(attributePaths = {"property", "customer"})
    @Query("SELECT viewing FROM PropertyViewing viewing WHERE viewing.property.id = :propertyId ORDER BY viewing.scheduledAt ASC")
    List<PropertyViewing> findAllForProperty(@Param("propertyId") Long propertyId);

    @EntityGraph(attributePaths = {"property", "customer"})
    @Query("SELECT viewing FROM PropertyViewing viewing WHERE viewing.id = :id")
    Optional<PropertyViewing> findWithRelationsById(@Param("id") Long id);
}
