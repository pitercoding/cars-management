package com.cars.backend.support;

import com.cars.backend.auth.User;
import com.cars.backend.auth.UserRepository;
import com.cars.backend.auth.UserRoles;
import com.cars.backend.config.JwtServiceGenerator;
import com.cars.backend.config.LoginRateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Base class for tests that exercise the whole stack (security filter chain,
 * controllers, services and the real PostgreSQL database) through MockMvc.
 * The database is emptied before every test so tests never depend on each other.
 */
@SpringBootTest
@AutoConfigureMockMvc
public abstract class ApiIntegrationTest {

    public static final String DEFAULT_PASSWORD = "password1";

    private static final Pattern ID_PATTERN = Pattern.compile("\"id\":(\\d+)");

    @Autowired protected MockMvc mockMvc;
    @Autowired protected JdbcTemplate jdbcTemplate;
    @Autowired protected UserRepository userRepository;
    @Autowired protected PasswordEncoder passwordEncoder;
    @Autowired protected JwtServiceGenerator jwtService;
    @Autowired protected LoginRateLimiter loginRateLimiter;

    @BeforeEach
    void cleanDatabase() {
        loginRateLimiter.clear();
        jdbcTemplate.execute("DELETE FROM car_accessory");
        jdbcTemplate.execute("DELETE FROM car");
        jdbcTemplate.execute("DELETE FROM owner");
        jdbcTemplate.execute("DELETE FROM brand");
        jdbcTemplate.execute("DELETE FROM accessory");
        jdbcTemplate.execute("DELETE FROM users");
    }

    // ---------- users and tokens ----------

    protected User createUser(String username, String role) {
        User user = new User();
        user.setFullName("Test " + username);
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(DEFAULT_PASSWORD));
        user.setRole(role);
        return userRepository.save(user);
    }

    /** Creates a user with the given role and returns a ready-to-use Authorization header value. */
    protected String authFor(String role) {
        User user = createUser("user-" + UUID.randomUUID(), role);
        return "Bearer " + jwtService.generateToken(user);
    }

    protected String adminAuth() {
        return authFor(UserRoles.ADMIN);
    }

    protected String standardUserAuth() {
        return authFor(UserRoles.STANDARD_USER);
    }

    // ---------- request helpers ----------

    protected static MockHttpServletRequestBuilder withJson(MockHttpServletRequestBuilder request,
                                                            String auth, String body) {
        return request.header("Authorization", auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body);
    }

    protected static long idOf(MvcResult result) throws Exception {
        Matcher matcher = ID_PATTERN.matcher(result.getResponse().getContentAsString());
        if (!matcher.find()) {
            throw new AssertionError("No id in response: " + result.getResponse().getContentAsString());
        }
        return Long.parseLong(matcher.group(1));
    }

    // ---------- data builders (created through the API) ----------

    protected long createBrand(String auth, String name, String taxId) throws Exception {
        return idOf(mockMvc.perform(withJson(post("/api/brands"), auth,
                        "{\"name\":\"%s\",\"taxIdentificationNumber\":\"%s\"}".formatted(name, taxId)))
                .andExpect(status().isCreated())
                .andReturn());
    }

    protected long createOwner(String auth, String fullName, String license) throws Exception {
        return idOf(mockMvc.perform(withJson(post("/api/owners"), auth,
                        "{\"fullName\":\"%s\",\"dateOfBirth\":\"1990-05-01\",\"driversLicense\":\"%s\"}"
                                .formatted(fullName, license)))
                .andExpect(status().isCreated())
                .andReturn());
    }

    protected long createAccessory(String auth, String name) throws Exception {
        return idOf(mockMvc.perform(withJson(post("/api/accessories"), auth,
                        "{\"name\":\"%s\"}".formatted(name)))
                .andExpect(status().isCreated())
                .andReturn());
    }

    protected static String carJson(String name, int year, long brandId, Long ownerId, long... accessoryIds) {
        StringBuilder accessories = new StringBuilder();
        for (int i = 0; i < accessoryIds.length; i++) {
            accessories.append(i == 0 ? "" : ",").append(accessoryIds[i]);
        }
        return "{\"name\":\"%s\",\"model\":\"Model X\",\"manufactureYear\":%d,\"brandId\":%d,\"ownerId\":%s,\"accessoryIds\":[%s]}"
                .formatted(name, year, brandId, ownerId, accessories);
    }

    protected long createCar(String auth, String name, int year, long brandId, Long ownerId, long... accessoryIds)
            throws Exception {
        return idOf(mockMvc.perform(withJson(post("/api/cars"), auth,
                        carJson(name, year, brandId, ownerId, accessoryIds)))
                .andExpect(status().isCreated())
                .andReturn());
    }
}
