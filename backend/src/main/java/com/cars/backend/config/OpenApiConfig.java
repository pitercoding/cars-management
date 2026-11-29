package com.cars.backend.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI (Swagger UI) metadata. Every endpoint except login and health
 * requires a JWT, so a bearer scheme is declared globally and the "Authorize"
 * button in Swagger UI accepts the token returned by POST /api/login.
 */
@Configuration
public class OpenApiConfig {

    private static final String BEARER_SCHEME = "bearerAuth";

    @Bean
    public OpenAPI carsManagementOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Cars Management API")
                        .version("1.0")
                        .description("REST API to manage cars, brands, owners, accessories and users. "
                                + "Log in with POST /api/login, then use the Authorize button "
                                + "to send the returned token as a Bearer token."))
                .components(new Components().addSecuritySchemes(BEARER_SCHEME,
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_SCHEME));
    }
}
