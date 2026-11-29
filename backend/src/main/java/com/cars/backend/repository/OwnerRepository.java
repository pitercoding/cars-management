package com.cars.backend.repository;

import com.cars.backend.entity.Owner;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface OwnerRepository extends JpaRepository<Owner, Long> {

    Optional<Owner> findByDriversLicense(String driversLicense);

    // Owner.car is the inverse side of a one-to-one, which Hibernate always
    // loads eagerly (one extra query per owner). Fetching it in the same query
    // avoids that.
    @Override
    @EntityGraph(attributePaths = "car")
    List<Owner> findAll();

    @EntityGraph(attributePaths = "car")
    @Query("SELECT o FROM Owner o WHERE o.car IS NULL")
    List<Owner> findAvailableOwners();
}
