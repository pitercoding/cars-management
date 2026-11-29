package com.cars.backend.api;

import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CarApiTest extends ApiIntegrationTest {

    private String auth;
    private long toyotaId;
    private long fordId;

    @BeforeEach
    void setUp() throws Exception {
        auth = standardUserAuth();
        toyotaId = createBrand(auth, "Toyota", "TAX-TOYOTA");
        fordId = createBrand(auth, "Ford", "TAX-FORD");
    }

    @Test
    void createdCarComesBackWithBrandOwnerAndAccessories() throws Exception {
        long ownerId = createOwner(auth, "Ann Lee", "LIC-1");
        long gps = createAccessory(auth, "GPS");
        long sunroof = createAccessory(auth, "Sunroof");

        mockMvc.perform(withJson(post("/api/cars"), auth, carJson("Corolla", 2021, toyotaId, ownerId, gps, sunroof)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Corolla"))
                .andExpect(jsonPath("$.brand.name").value("Toyota"))
                .andExpect(jsonPath("$.owner.fullName").value("Ann Lee"))
                .andExpect(jsonPath("$.accessories", hasSize(2)));
    }

    @Test
    void carWithoutOwnerOrAccessoriesIsValid() throws Exception {
        mockMvc.perform(withJson(post("/api/cars"), auth, carJson("Fiesta", 2018, fordId, null)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.owner").doesNotExist())
                .andExpect(jsonPath("$.accessories", hasSize(0)));
    }

    @Test
    void getByIdAndListReturnTheStoredCars() throws Exception {
        long first = createCar(auth, "Corolla", 2021, toyotaId, null);
        createCar(auth, "Fiesta", 2018, fordId, null);

        mockMvc.perform(get("/api/cars/" + first).header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Corolla"));

        mockMvc.perform(get("/api/cars").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void unknownCarReturns404() throws Exception {
        mockMvc.perform(get("/api/cars/999999").header("Authorization", auth))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Car not found with id: 999999"));
    }

    @Test
    void searchEndpointsFilterByNameBrandAndYear() throws Exception {
        createCar(auth, "Corolla", 2021, toyotaId, null);
        createCar(auth, "Yaris", 2015, toyotaId, null);
        createCar(auth, "Fiesta", 2018, fordId, null);

        mockMvc.perform(get("/api/cars/findByName").param("name", "Yaris").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Yaris"));

        mockMvc.perform(get("/api/cars/findByBrand").param("brandId", String.valueOf(toyotaId))
                        .header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/cars/findByManufactureYearGreaterThan").param("manufactureYear", "2017")
                        .header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void optionalPaginationSplitsTheListWithoutChangingThePlainEndpoint() throws Exception {
        for (int i = 1; i <= 5; i++) {
            createCar(auth, "Car " + i, 2020, toyotaId, null);
        }

        mockMvc.perform(get("/api/cars").param("page", "0").param("size", "2").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.page.totalElements").value(5))
                .andExpect(jsonPath("$.page.totalPages").value(3));

        mockMvc.perform(get("/api/cars").param("page", "2").param("size", "2").header("Authorization", auth))
                .andExpect(jsonPath("$.content", hasSize(1)));

        mockMvc.perform(get("/api/cars").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(5)));
    }

    @Test
    void validationErrorsReturn400WithTheFieldMessage() throws Exception {
        mockMvc.perform(withJson(post("/api/cars"), auth,
                        "{\"name\":\"\",\"model\":\"M\",\"manufactureYear\":2020,\"brandId\":" + toyotaId + "}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Car name is required!"));

        mockMvc.perform(withJson(post("/api/cars"), auth,
                        "{\"name\":\"X\",\"model\":\"M\",\"manufactureYear\":2020}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Brand is required!"));
    }

    @Test
    void unknownBrandOrOwnerReturns404() throws Exception {
        mockMvc.perform(withJson(post("/api/cars"), auth, carJson("X", 2020, 999999, null)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Brand not found with id: 999999"));

        mockMvc.perform(withJson(post("/api/cars"), auth, carJson("X", 2020, toyotaId, 999999L)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Owner not found with id: 999999"));
    }

    @Test
    void jeepCompassBusinessRuleIsEnforcedOnCreateAndUpdate() throws Exception {
        mockMvc.perform(withJson(post("/api/cars"), auth, carJson("Jeep Compass", 2005, fordId, null)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message")
                        .value("Jeep Compass cannot have a manufacture year earlier than 2006."));

        long id = createCar(auth, "Jeep Compass", 2006, fordId, null);

        mockMvc.perform(withJson(put("/api/cars/" + id), auth, carJson("Jeep Compass", 2000, fordId, null)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void anOwnerCanOnlyHaveOneCar() throws Exception {
        long ownerId = createOwner(auth, "Ann Lee", "LIC-1");
        createCar(auth, "Corolla", 2021, toyotaId, ownerId);

        mockMvc.perform(withJson(post("/api/cars"), auth, carJson("Yaris", 2019, toyotaId, ownerId)))
                .andExpect(status().isConflict());
    }

    @Test
    void updateReplacesBrandOwnerAndAccessories() throws Exception {
        long ownerId = createOwner(auth, "Ann Lee", "LIC-1");
        long gps = createAccessory(auth, "GPS");
        long sunroof = createAccessory(auth, "Sunroof");
        long id = createCar(auth, "Corolla", 2021, toyotaId, ownerId, gps);

        mockMvc.perform(withJson(put("/api/cars/" + id), auth,
                        carJson("Corolla Cross", 2022, fordId, null, sunroof)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Corolla Cross"))
                .andExpect(jsonPath("$.brand.name").value("Ford"))
                .andExpect(jsonPath("$.owner").doesNotExist())
                .andExpect(jsonPath("$.accessories", hasSize(1)))
                .andExpect(jsonPath("$.accessories[0].name").value("Sunroof"));
    }

    @Test
    void carWithAnOwnerOrAccessoriesCannotBeDeleted() throws Exception {
        long ownerId = createOwner(auth, "Ann Lee", "LIC-1");
        long withOwner = createCar(auth, "Corolla", 2021, toyotaId, ownerId);
        long withAccessory = createCar(auth, "Fiesta", 2018, fordId, null, createAccessory(auth, "GPS"));

        mockMvc.perform(delete("/api/cars/" + withOwner).header("Authorization", auth))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message")
                        .value("This car cannot be deleted because it has related data: owner or accessories"));
        mockMvc.perform(delete("/api/cars/" + withAccessory).header("Authorization", auth))
                .andExpect(status().isBadRequest());
    }

    @Test
    void carWithoutRelatedDataCanBeDeleted() throws Exception {
        long id = createCar(auth, "Fiesta", 2018, fordId, null);

        mockMvc.perform(delete("/api/cars/" + id).header("Authorization", auth))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/cars/" + id).header("Authorization", auth))
                .andExpect(status().isNotFound());
    }
}
