package com.cars.backend.repository;

import com.cars.backend.entity.Car;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

/**
 * Every query that feeds CarResponseDTO loads the brand, owner and accessories
 * together (entity graph) instead of one extra query per car (N+1).
 * The paged query leaves out the accessories collection: fetching a collection
 * with pagination would paginate in memory, so those are batch-loaded instead
 * (see hibernate.default_batch_fetch_size).
 */
public interface CarRepository extends JpaRepository<Car, Long> {

    @Override
    @EntityGraph(attributePaths = {"brand", "owner", "accessories"})
    List<Car> findAll();

    @Override
    @EntityGraph(attributePaths = {"brand", "owner"})
    Page<Car> findAll(Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {"brand", "owner", "accessories"})
    Optional<Car> findById(Long id);

    @EntityGraph(attributePaths = {"brand", "owner", "accessories"})
    List<Car> findByName(String name);

    @EntityGraph(attributePaths = {"brand", "owner", "accessories"})
    List<Car> findByBrandId(Long brandId);

    @EntityGraph(attributePaths = {"brand", "owner", "accessories"})
    @Query("FROM Car c WHERE c.manufactureYear > :manufactureYear")
    List<Car> findByManufactureYearGreaterThan(int manufactureYear);
}
