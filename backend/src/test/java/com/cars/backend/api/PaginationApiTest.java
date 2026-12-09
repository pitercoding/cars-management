package com.cars.backend.api;

import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The optional ?page=&size= listing of brands, owners, accessories and users. */
class PaginationApiTest extends ApiIntegrationTest {

    @Test
    void brandsAreSplitIntoPagesWhileThePlainEndpointStillReturnsEverything() throws Exception {
        String auth = standardUserAuth();
        for (int i = 1; i <= 5; i++) {
            createBrand(auth, "Brand " + i, "TAX-" + i);
        }

        mockMvc.perform(get("/api/brands").param("page", "0").param("size", "2").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[0].name").value("Brand 1"))
                .andExpect(jsonPath("$.page.totalElements").value(5))
                .andExpect(jsonPath("$.page.totalPages").value(3));

        mockMvc.perform(get("/api/brands").param("page", "2").param("size", "2").header("Authorization", auth))
                .andExpect(jsonPath("$.content", hasSize(1)));

        mockMvc.perform(get("/api/brands").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(5)));
    }

    @Test
    void ownersAreSplitIntoPages() throws Exception {
        String auth = standardUserAuth();
        for (int i = 1; i <= 3; i++) {
            createOwner(auth, "Owner " + i, "LIC-" + i);
        }

        mockMvc.perform(get("/api/owners").param("page", "1").param("size", "2").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.page.totalElements").value(3))
                .andExpect(jsonPath("$.page.totalPages").value(2));

        mockMvc.perform(get("/api/owners").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void accessoriesAreSplitIntoPages() throws Exception {
        String auth = standardUserAuth();
        for (int i = 1; i <= 3; i++) {
            createAccessory(auth, "Accessory " + i);
        }

        mockMvc.perform(get("/api/accessories").param("page", "0").param("size", "2").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.page.totalPages").value(2));

        mockMvc.perform(get("/api/accessories").header("Authorization", auth))
                .andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void usersAreSplitIntoPagesForAdminsOnly() throws Exception {
        String admin = adminAuth();
        createUser("user-a", "STANDARD_USER");
        createUser("user-b", "STANDARD_USER");

        mockMvc.perform(get("/api/users").param("page", "0").param("size", "2").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.page.totalElements").value(3))
                .andExpect(jsonPath("$.page.totalPages").value(2));

        mockMvc.perform(get("/api/users").param("page", "0").param("size", "2")
                        .header("Authorization", standardUserAuth()))
                .andExpect(status().isForbidden());
    }

    @Test
    void thePageSizeIsClamped() throws Exception {
        String auth = standardUserAuth();
        createBrand(auth, "Only", "TAX-1");

        mockMvc.perform(get("/api/brands").param("page", "-3").param("size", "100000").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.page.number").value(0))
                .andExpect(jsonPath("$.page.size").value(100));
    }
}
