package com.cars.backend.api;

import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The default limit is 5 failed logins per address per minute (see application.properties). */
class LoginRateLimitApiTest extends ApiIntegrationTest {

    private static String login(String username, String password) {
        return "{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password);
    }

    private void failToLogIn(int times) throws Exception {
        for (int i = 0; i < times; i++) {
            mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                            .content(login("jane", "wrong-password")))
                    .andExpect(status().isUnauthorized());
        }
    }

    @Test
    void afterTooManyFailuresLoginAnswers429EvenWithTheRightPassword() throws Exception {
        createUser("jane", "ROLE_STANDARD_USER");
        failToLogIn(5);

        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content(login("jane", DEFAULT_PASSWORD)))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"))
                .andExpect(jsonPath("$.status").value(429))
                .andExpect(jsonPath("$.message").value(
                        "Too many failed login attempts. Please wait a minute and try again!"));
    }

    @Test
    void fewerFailuresThanTheLimitDoNotBlockAndASuccessClearsThem() throws Exception {
        createUser("jane", "ROLE_STANDARD_USER");
        failToLogIn(4);

        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content(login("jane", DEFAULT_PASSWORD)))
                .andExpect(status().isOk());

        // the success cleared the counter, so four more failures are still allowed
        failToLogIn(4);
        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content(login("jane", DEFAULT_PASSWORD)))
                .andExpect(status().isOk());
    }

    @Test
    void blockingLoginDoesNotAffectTheRestOfTheApi() throws Exception {
        String auth = standardUserAuth();
        failToLogIn(5);

        mockMvc.perform(get("/api/brands").header("Authorization", auth))
                .andExpect(status().isOk());
    }
}
