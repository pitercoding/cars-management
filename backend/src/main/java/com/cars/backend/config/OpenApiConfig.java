package com.cars.backend.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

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

    /**
     * Adds the error responses every endpoint can produce, so they do not have to be
     * repeated on each controller method. They mirror what GlobalExceptionHandler and the
     * security handlers return, always with the ErrorResponse body:
     * 400 validation and business rules, 401 missing or invalid token, 403 missing role,
     * 404 unknown id, 409 duplicate value or record still in use.
     * An explicit @ApiResponse on a method always wins over these defaults.
     */
    @Bean
    public OpenApiCustomizer errorResponsesCustomizer() {
        return openApi -> openApi.getPaths().forEach((path, item) ->
                item.readOperationsMap().forEach((method, operation) -> {
                    if (path.equals("/health")) {
                        operation.setSecurity(List.of());
                    } else if (path.equals("/api/login")) {
                        operation.setSecurity(List.of());
                        addError(operation, "400", "Missing or invalid fields");
                    } else if (path.startsWith("/api/")) {
                        addStandardErrors(path, method, operation);
                    }
                    describeSuccessStatus(path, method, operation);
                    describePathIds(operation);
                }));
    }

    private void addStandardErrors(String path, PathItem.HttpMethod method, Operation operation) {
        boolean writes = method == PathItem.HttpMethod.POST || method == PathItem.HttpMethod.PUT;
        boolean passwordChange = path.equals("/api/users/me/password");
        boolean cars = path.startsWith("/api/cars");

        if (writes || (cars && method == PathItem.HttpMethod.DELETE)) {
            addError(operation, "400", cars && method == PathItem.HttpMethod.DELETE
                    ? "The car still has an owner or accessories and cannot be deleted"
                    : "Invalid or missing fields, or a business rule was broken");
        }
        addError(operation, "401", "Missing, invalid or expired token");
        if (path.startsWith("/api/users")) {
            addError(operation, "403", passwordChange
                    ? "The demo account cannot change its password"
                    : "Only administrators can manage users");
        }
        if (path.contains("{id}")) {
            addError(operation, "404", "No record with this id");
        }
        boolean referenceData = path.startsWith("/api/brands") || path.startsWith("/api/owners")
                || path.startsWith("/api/accessories");
        if (!passwordChange && (writes || (referenceData && method == PathItem.HttpMethod.DELETE))) {
            addError(operation, "409", method == PathItem.HttpMethod.DELETE
                    ? "The record is still used by a car"
                    : "A unique value already exists (for example a tax number, license or username)");
        }
    }

    private void addError(Operation operation, String code, String description) {
        if (operation.getResponses().containsKey(code)) {
            return;
        }
        operation.getResponses().addApiResponse(code, new ApiResponse()
                .description(description)
                .content(new Content().addMediaType("application/json",
                        new MediaType().schema(new Schema<>().$ref("#/components/schemas/ErrorResponse")))));
    }

    /** The controllers answer 201 to creations and 204 to deletions, but the generator assumes 200. */
    private void describeSuccessStatus(String path, PathItem.HttpMethod method, Operation operation) {
        ApiResponse ok = operation.getResponses().get("200");
        if (ok == null || !path.startsWith("/api/")) {
            return;
        }
        if (method == PathItem.HttpMethod.POST && !path.equals("/api/login")) {
            ok.setDescription("Created");
            moveResponse(operation, "200", "201");
        } else if (method == PathItem.HttpMethod.DELETE) {
            operation.getResponses().remove("200");
            operation.getResponses().addApiResponse("204", new ApiResponse().description("Deleted, no content"));
        }
    }

    private void moveResponse(Operation operation, String from, String to) {
        ApiResponse response = operation.getResponses().remove(from);
        operation.getResponses().addApiResponse(to, response);
    }

    private void describePathIds(Operation operation) {
        if (operation.getParameters() == null) {
            return;
        }
        operation.getParameters().stream()
                .filter(p -> "id".equals(p.getName()) && p.getDescription() == null)
                .forEach(p -> p.setDescription("Identifier of the record"));
    }
}
