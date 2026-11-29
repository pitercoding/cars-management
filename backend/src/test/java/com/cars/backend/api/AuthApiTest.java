package com.cars.backend.api;

import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.emptyString;
import static org.hamcrest.Matchers.not;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthApiTest extends ApiIntegrationTest {

    private static String login(String username, String password) {
        return "{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password);
    }

    @Test
    void loginReturnsATokenThatOpensProtectedEndpoints() throws Exception {
        createUser("jane", "ROLE_STANDARD_USER");

        String token = mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content(login("jane", DEFAULT_PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(content().string(not(emptyString())))
                .andReturn().getResponse().getContentAsString();

        mockMvc.perform(get("/api/brands").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void wrongPasswordReturns401WithGenericMessage() throws Exception {
        createUser("jane", "ROLE_STANDARD_USER");

        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content(login("jane", "wrong-password")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid username or password!"));
    }

    @Test
    void unknownUserGetsTheSameResponseAsAWrongPassword() throws Exception {
        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content(login("nobody", "whatever1")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid username or password!"));
    }

    @Test
    void protectedEndpointWithoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/cars"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void protectedEndpointWithGarbageTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/cars").header("Authorization", "Bearer not.a.jwt"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenOfADeletedUserIsRejected() throws Exception {
        String auth = standardUserAuth();
        jdbcTemplate.execute("DELETE FROM users");

        mockMvc.perform(get("/api/cars").header("Authorization", auth))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void healthIsPublic() throws Exception {
        mockMvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(content().string("ok"));
    }
}
