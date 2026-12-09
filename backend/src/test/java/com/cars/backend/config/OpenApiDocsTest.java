package com.cars.backend.config;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OpenApiDocsTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void apiDocsArePublicAndDescribeTheApi() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Cars Management API"))
                .andExpect(jsonPath("$.paths['/api/cars']").exists())
                .andExpect(jsonPath("$.paths['/api/login']").exists())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"));
    }

    @Test
    void swaggerUiIsPublic() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("Swagger UI")));
    }

    @Test
    void protectedEndpointsStillRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/cars"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void everyOperationHasASummaryAndAnErrorBodySchema() throws Exception {
        String docs = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        List<Map<String, Object>> operations = JsonPath.read(docs, "$.paths[*][*]");

        assertThat(operations).isNotEmpty();
        assertThat(operations).allSatisfy(operation ->
                assertThat(operation.get("summary")).as("summary of %s", operation).isNotNull());
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(jsonPath("$.components.schemas.ErrorResponse.properties.message").exists());
    }

    @Test
    void errorResponsesAreDocumentedWhereTheyCanHappen() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                // validation and conflicts on writes
                .andExpect(jsonPath("$.paths['/api/cars'].post.responses['400']").exists())
                .andExpect(jsonPath("$.paths['/api/brands'].post.responses['409']").exists())
                // every secured endpoint can answer 401; unknown ids answer 404
                .andExpect(jsonPath("$.paths['/api/cars'].get.responses['401']").exists())
                .andExpect(jsonPath("$.paths['/api/cars/{id}'].get.responses['404']").exists())
                // only the user management endpoints are restricted by role
                .andExpect(jsonPath("$.paths['/api/users'].get.responses['403']").exists())
                .andExpect(jsonPath("$.paths['/api/cars'].get.responses['403']").doesNotExist())
                // error bodies use the shared schema
                .andExpect(jsonPath("$.paths['/api/cars'].post.responses['400'].content['application/json'].schema['$ref']")
                        .value("#/components/schemas/ErrorResponse"));
    }

    @Test
    void publicEndpointsDeclareNoSecurityRequirement() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/login'].post.security").isEmpty())
                .andExpect(jsonPath("$.paths['/health'].get.security").isEmpty())
                .andExpect(jsonPath("$.paths['/api/login'].post.responses['200'].content['text/plain']").exists())
                .andExpect(jsonPath("$.paths['/api/login'].post.responses['401']").exists());
    }

    @Test
    void successStatusesMatchWhatTheControllersReturn() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/cars'].post.responses['201']").exists())
                .andExpect(jsonPath("$.paths['/api/cars'].post.responses['200']").doesNotExist())
                .andExpect(jsonPath("$.paths['/api/cars/{id}'].delete.responses['204']").exists())
                .andExpect(jsonPath("$.paths['/api/cars/{id}'].delete.responses['200']").doesNotExist())
                .andExpect(jsonPath("$.paths['/api/login'].post.responses['200']").exists());
    }

    @Test
    void carListingDocumentsTheOptionalPaginationParameters() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/cars'].get.summary").value("List cars"))
                .andExpect(jsonPath("$.paths['/api/cars'].get.parameters[?(@.name=='page')]").isNotEmpty())
                .andExpect(jsonPath("$.paths['/api/cars'].get.parameters[?(@.name=='page' && @.required == true)]").isEmpty())
                .andExpect(jsonPath("$.paths['/api/cars'].get.parameters[?(@.name=='size')]").isNotEmpty())
                .andExpect(jsonPath("$.paths['/api/cars'].get.parameters[?(@.name=='size' && @.required == true)]").isEmpty());
    }

    @Test
    void everyListingDocumentsTheOptionalPaginationParameters() throws Exception {
        for (String path : new String[]{"/api/brands", "/api/owners", "/api/accessories", "/api/users"}) {
            mockMvc.perform(get("/v3/api-docs"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.paths['" + path + "'].get.parameters[?(@.name=='page')]").isNotEmpty())
                    .andExpect(jsonPath("$.paths['" + path + "'].get.parameters[?(@.name=='page' && @.required == true)]").isEmpty())
                    .andExpect(jsonPath("$.paths['" + path + "'].get.parameters[?(@.name=='size')]").isNotEmpty());
        }
    }
}
