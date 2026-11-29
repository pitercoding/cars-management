package com.cars.backend.api;

import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Brands, owners and accessories: CRUD, validation, duplicates and deletion of records in use. */
class ReferenceDataApiTest extends ApiIntegrationTest {

    private String auth;

    @BeforeEach
    void setUp() {
        auth = standardUserAuth();
    }

    private static String ownerJson(String name, String birth, String license) {
        return "{\"fullName\":\"%s\",\"dateOfBirth\":\"%s\",\"driversLicense\":\"%s\"}"
                .formatted(name, birth, license);
    }

    // ---------- brands ----------

    @Test
    void brandCrudFlow() throws Exception {
        long id = createBrand(auth, "Toyota", "TAX-1");

        mockMvc.perform(get("/api/brands/" + id).header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Toyota"));

        mockMvc.perform(withJson(put("/api/brands/" + id), auth,
                        "{\"name\":\"Toyota Motors\",\"taxIdentificationNumber\":\"TAX-1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Toyota Motors"));

        mockMvc.perform(get("/api/brands").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(delete("/api/brands/" + id).header("Authorization", auth))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/brands/" + id).header("Authorization", auth))
                .andExpect(status().isNotFound());
    }

    @Test
    void brandValidationAndDuplicateTaxId() throws Exception {
        mockMvc.perform(withJson(post("/api/brands"), auth,
                        "{\"name\":\"\",\"taxIdentificationNumber\":\"TAX-1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Brand name is required!"));

        createBrand(auth, "Toyota", "TAX-1");

        mockMvc.perform(withJson(post("/api/brands"), auth,
                        "{\"name\":\"Other\",\"taxIdentificationNumber\":\"TAX-1\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void brandWithCarsCannotBeDeleted() throws Exception {
        long brandId = createBrand(auth, "Toyota", "TAX-1");
        createCar(auth, "Corolla", 2021, brandId, null);

        mockMvc.perform(delete("/api/brands/" + brandId).header("Authorization", auth))
                .andExpect(status().isConflict());
    }

    // ---------- owners ----------

    @Test
    void ownerCrudFlowIncludesTheComputedAge() throws Exception {
        long id = createOwner(auth, "Ann Lee", "LIC-1");

        mockMvc.perform(get("/api/owners/" + id).header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Ann Lee"))
                .andExpect(jsonPath("$.age").isNumber());

        mockMvc.perform(withJson(put("/api/owners/" + id), auth, ownerJson("Ann Smith", "1990-05-01", "LIC-1")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Ann Smith"));

        mockMvc.perform(delete("/api/owners/" + id).header("Authorization", auth))
                .andExpect(status().isNoContent());
    }

    @Test
    void ownerAgeAndLicenseRules() throws Exception {
        String tooYoung = LocalDate.now().minusYears(10).toString();
        mockMvc.perform(withJson(post("/api/owners"), auth, ownerJson("Kid", tooYoung, "LIC-9")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Owner must be at least 16 years old."));

        String tooOld = LocalDate.now().minusYears(130).toString();
        mockMvc.perform(withJson(post("/api/owners"), auth, ownerJson("Old", tooOld, "LIC-8")))
                .andExpect(status().isBadRequest());

        long first = createOwner(auth, "Ann Lee", "LIC-1");
        createOwner(auth, "Bob Ray", "LIC-2");

        mockMvc.perform(withJson(post("/api/owners"), auth, ownerJson("Copy", "1990-05-01", "LIC-1")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Driver's License already exists."));

        // keeping your own license on update is fine, taking another owner's is not
        mockMvc.perform(withJson(put("/api/owners/" + first), auth, ownerJson("Ann Lee", "1990-05-01", "LIC-1")))
                .andExpect(status().isOk());
        mockMvc.perform(withJson(put("/api/owners/" + first), auth, ownerJson("Ann Lee", "1990-05-01", "LIC-2")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void availableOwnersExcludesOwnersThatAlreadyHaveACar() throws Exception {
        long brandId = createBrand(auth, "Toyota", "TAX-1");
        long busy = createOwner(auth, "Ann Lee", "LIC-1");
        createOwner(auth, "Bob Ray", "LIC-2");
        createCar(auth, "Corolla", 2021, brandId, busy);

        mockMvc.perform(get("/api/owners").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(2)));
        mockMvc.perform(get("/api/owners/available").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].fullName").value("Bob Ray"));
    }

    @Test
    void ownerWithACarCannotBeDeleted() throws Exception {
        long brandId = createBrand(auth, "Toyota", "TAX-1");
        long ownerId = createOwner(auth, "Ann Lee", "LIC-1");
        createCar(auth, "Corolla", 2021, brandId, ownerId);

        mockMvc.perform(delete("/api/owners/" + ownerId).header("Authorization", auth))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message")
                        .value("This owner cannot be deleted because they are linked to a car."));
    }

    // ---------- accessories ----------

    @Test
    void accessoryCrudFlow() throws Exception {
        long id = createAccessory(auth, "GPS");

        mockMvc.perform(withJson(put("/api/accessories/" + id), auth, "{\"name\":\"GPS Pro\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("GPS Pro"));
        mockMvc.perform(get("/api/accessories").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(1)));
        mockMvc.perform(delete("/api/accessories/" + id).header("Authorization", auth))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/accessories/" + id).header("Authorization", auth))
                .andExpect(status().isNotFound());
    }

    @Test
    void accessoryNamesAreUniqueIgnoringCase() throws Exception {
        long gps = createAccessory(auth, "GPS");
        long sunroof = createAccessory(auth, "Sunroof");

        mockMvc.perform(withJson(post("/api/accessories"), auth, "{\"name\":\"gps\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Accessory already exists."));

        mockMvc.perform(withJson(put("/api/accessories/" + sunroof), auth, "{\"name\":\"GPS\"}"))
                .andExpect(status().isBadRequest());
        // renaming only the case of its own name is allowed
        mockMvc.perform(withJson(put("/api/accessories/" + gps), auth, "{\"name\":\"Gps\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(withJson(post("/api/accessories"), auth, "{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Accessory name is required!"));
    }

    @Test
    void accessoryInUseCannotBeDeleted() throws Exception {
        long brandId = createBrand(auth, "Toyota", "TAX-1");
        long gps = createAccessory(auth, "GPS");
        createCar(auth, "Corolla", 2021, brandId, null, gps);

        mockMvc.perform(delete("/api/accessories/" + gps).header("Authorization", auth))
                .andExpect(status().isConflict());
    }
}
