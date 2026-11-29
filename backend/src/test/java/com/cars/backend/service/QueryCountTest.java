package com.cars.backend.service;

import com.cars.backend.entity.Accessory;
import com.cars.backend.entity.Brand;
import com.cars.backend.entity.Car;
import com.cars.backend.entity.Owner;
import com.cars.backend.repository.AccessoryRepository;
import com.cars.backend.repository.BrandRepository;
import com.cars.backend.repository.CarRepository;
import com.cars.backend.repository.OwnerRepository;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Guards against N+1 queries in the list endpoints by counting the SQL
 * statements Hibernate really prepares. Needs a real database, like
 * BackendApplicationTests.
 */
@SpringBootTest
@TestPropertySource(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class QueryCountTest {

    private static final int CARS = 6;

    @Autowired private CarService carService;
    @Autowired private OwnerService ownerService;
    @Autowired private CarRepository carRepository;
    @Autowired private BrandRepository brandRepository;
    @Autowired private OwnerRepository ownerRepository;
    @Autowired private AccessoryRepository accessoryRepository;
    @Autowired private EntityManagerFactory entityManagerFactory;
    @Autowired private PlatformTransactionManager transactionManager;
    @Autowired private JdbcTemplate jdbcTemplate;

    private Statistics statistics;

    @BeforeEach
    void createData() {
        statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();

        List<Brand> brands = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            brands.add(brandRepository.save(new Brand("Brand " + i, UUID.randomUUID().toString())));
        }
        List<Accessory> accessories = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            Accessory accessory = new Accessory();
            accessory.setName("Accessory " + UUID.randomUUID());
            accessories.add(accessoryRepository.save(accessory));
        }
        for (int i = 0; i < CARS; i++) {
            Owner owner = new Owner();
            owner.setFullName("Owner " + i);
            owner.setDateOfBirth(LocalDate.of(1990, 1, 1));
            owner.setDriversLicense(UUID.randomUUID().toString());
            owner = ownerRepository.save(owner);

            Car car = new Car();
            car.setName("Car " + i);
            car.setModel("Model " + i);
            car.setManufactureYear(2020);
            car.setBrand(brands.get(i % brands.size()));
            car.setOwner(owner);
            car.setAccessories(new ArrayList<>(accessories.subList(0, 2)));
            carRepository.save(car);
        }
    }

    @AfterEach
    void deleteData() {
        jdbcTemplate.execute("DELETE FROM car_accessory");
        jdbcTemplate.execute("DELETE FROM car");
        jdbcTemplate.execute("DELETE FROM owner");
        jdbcTemplate.execute("DELETE FROM brand");
        jdbcTemplate.execute("DELETE FROM accessory");
    }

    private <T> T inTransaction(java.util.function.Supplier<T> action) {
        return new TransactionTemplate(transactionManager).execute(status -> action.get());
    }

    @Test
    void listingCarsDoesNotRunOneQueryPerRow() {
        statistics.clear();

        int size = inTransaction(() -> carService.getAllCars()).size();

        long queries = statistics.getPrepareStatementCount();
        System.out.println("QUERY COUNT getAllCars (" + size + " cars): " + queries);
        assertEquals(CARS, size);
        assertTrue(queries <= 3, "getAllCars ran " + queries + " SQL statements");
    }

    @Test
    void listingOwnersDoesNotRunOneQueryPerRow() {
        statistics.clear();

        int size = inTransaction(() -> ownerService.getAllOwners()).size();

        long queries = statistics.getPrepareStatementCount();
        System.out.println("QUERY COUNT getAllOwners (" + size + " owners): " + queries);
        assertEquals(CARS, size);
        assertTrue(queries <= 2, "getAllOwners ran " + queries + " SQL statements");
    }

    @Test
    void pagedCarListingStaysAtAFewQueriesAndPaginatesInTheDatabase() {
        statistics.clear();

        var page = inTransaction(() -> carService.getCarsPage(0, 4));

        long queries = statistics.getPrepareStatementCount();
        System.out.println("QUERY COUNT getCarsPage (4 of " + CARS + " cars): " + queries);
        assertEquals(4, page.getContent().size());
        assertEquals(CARS, page.getMetadata().totalElements());
        // page query + count query + one batched query for the accessories
        assertTrue(queries <= 3, "getCarsPage ran " + queries + " SQL statements");
    }

    @Test
    void pageSizeIsClampedAndNegativePageIsTreatedAsFirst() {
        var page = inTransaction(() -> carService.getCarsPage(-5, 100_000));

        assertEquals(CarService.MAX_PAGE_SIZE, page.getMetadata().size());
        assertEquals(0, page.getMetadata().number());
        assertEquals(CARS, page.getContent().size());
    }
}
