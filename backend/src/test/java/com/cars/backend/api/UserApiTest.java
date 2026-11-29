package com.cars.backend.api;

import com.cars.backend.auth.UserRoles;
import com.cars.backend.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UserApiTest extends ApiIntegrationTest {

    private static String userJson(String username, String password, String role) {
        return "{\"fullName\":\"Jane Doe\",\"username\":\"%s\",\"password\":\"%s\",\"role\":\"%s\"}"
                .formatted(username, password, role);
    }

    @Test
    void standardUserCannotManageUsers() throws Exception {
        String auth = standardUserAuth();

        mockMvc.perform(get("/api/users").header("Authorization", auth))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
        mockMvc.perform(withJson(post("/api/users"), auth, userJson("x", "password1", UserRoles.ADMIN)))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/users/1").header("Authorization", auth))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCreatesListsAndDeletesUsersWithoutEverExposingThePassword() throws Exception {
        String auth = adminAuth();

        long id = idOf(mockMvc.perform(withJson(post("/api/users"), auth,
                        userJson("jane", "password1", UserRoles.STANDARD_USER)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("jane"))
                .andExpect(jsonPath("$.role").value(UserRoles.STANDARD_USER))
                .andExpect(content().string(not(containsString("password"))))
                .andReturn());

        mockMvc.perform(get("/api/users").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("jane")))
                .andExpect(content().string(not(containsString("password"))));

        mockMvc.perform(delete("/api/users/" + id).header("Authorization", auth))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/users/" + id).header("Authorization", auth))
                .andExpect(status().isNotFound());
    }

    @Test
    void createUserRejectsUnknownRolesShortPasswordsAndDuplicateUsernames() throws Exception {
        String auth = adminAuth();

        mockMvc.perform(withJson(post("/api/users"), auth, userJson("a", "password1", "ROLE_SUPERUSER")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Role must be ROLE_ADMIN or ROLE_STANDARD_USER!"));

        mockMvc.perform(withJson(post("/api/users"), auth, userJson("a", "abc", UserRoles.ADMIN)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(withJson(post("/api/users"), auth, userJson("dup", "password1", UserRoles.ADMIN)))
                .andExpect(status().isCreated());
        mockMvc.perform(withJson(post("/api/users"), auth, userJson("dup", "password1", UserRoles.ADMIN)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Username already exists."));
    }

    @Test
    void updateKeepsThePasswordWhenItIsLeftEmpty() throws Exception {
        String auth = adminAuth();
        long id = idOf(mockMvc.perform(withJson(post("/api/users"), auth,
                        userJson("jane", "password1", UserRoles.STANDARD_USER)))
                .andExpect(status().isCreated()).andReturn());

        mockMvc.perform(withJson(put("/api/users/" + id), auth,
                        "{\"fullName\":\"Jane Updated\",\"username\":\"jane\",\"password\":\"\",\"role\":\"ROLE_ADMIN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Jane Updated"))
                .andExpect(jsonPath("$.role").value(UserRoles.ADMIN));

        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content("{\"username\":\"jane\",\"password\":\"password1\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void changingYourPasswordRequiresTheCurrentOne() throws Exception {
        createUser("jane", UserRoles.STANDARD_USER);
        String token = mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content("{\"username\":\"jane\",\"password\":\"" + DEFAULT_PASSWORD + "\"}"))
                .andReturn().getResponse().getContentAsString();
        String auth = "Bearer " + token;

        mockMvc.perform(withJson(put("/api/users/me/password"), auth,
                        "{\"currentPassword\":\"wrong\",\"password\":\"newpass1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Current password is incorrect."));

        mockMvc.perform(withJson(put("/api/users/me/password"), auth, "{\"password\":\"newpass1\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(withJson(put("/api/users/me/password"), auth,
                        "{\"currentPassword\":\"" + DEFAULT_PASSWORD + "\",\"password\":\"newpass1\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content("{\"username\":\"jane\",\"password\":\"newpass1\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/login").contentType(APPLICATION_JSON)
                        .content("{\"username\":\"jane\",\"password\":\"" + DEFAULT_PASSWORD + "\"}"))
                .andExpect(status().isUnauthorized());
    }
}
