package com.cars.backend.api;

import com.cars.backend.auth.User;
import com.cars.backend.auth.UserRoles;
import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The demo account is switched on here the same way it is in production: by its password. */
@TestPropertySource(properties = {"DEMO_USERNAME=demo", "DEMO_PASSWORD=demo-pass-1"})
class DemoAccountApiTest extends ApiIntegrationTest {

    private String authForUser(String username) {
        User user = createUser(username, UserRoles.STANDARD_USER);
        return "Bearer " + jwtService.generateToken(user);
    }

    private static final String CHANGE_PASSWORD =
            "{\"currentPassword\":\"" + DEFAULT_PASSWORD + "\",\"password\":\"newpass1\"}";

    @Test
    void theDemoAccountCannotChangeItsPassword() throws Exception {
        String auth = authForUser("demo");

        mockMvc.perform(withJson(put("/api/users/me/password"), auth, CHANGE_PASSWORD))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("The demo account cannot change its password."));
    }

    @Test
    void otherUsersStillChangeTheirPasswords() throws Exception {
        String auth = authForUser("jane");

        mockMvc.perform(withJson(put("/api/users/me/password"), auth, CHANGE_PASSWORD))
                .andExpect(status().isOk());
    }

    @Test
    void theDemoAccountCanBrowseTheDataButNotManageUsers() throws Exception {
        String auth = authForUser("demo");

        mockMvc.perform(get("/api/cars").header("Authorization", auth))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/users").header("Authorization", auth))
                .andExpect(status().isForbidden());
    }
}
