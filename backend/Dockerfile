# Dockerfile for the Spring Boot backend

# ---------- Stage 1: build ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Resolve dependencies first so this layer is cached until pom.xml changes
COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src

# Tests run in CI, so they are skipped here
RUN mvn -B -DskipTests package

# ---------- Stage 2: runtime image ----------
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as an unprivileged user instead of root
RUN groupadd --system app && useradd --system --gid app --no-create-home app

COPY --from=build --chown=app:app /app/target/*.jar /app/app.jar

# Production profile
ENV SPRING_PROFILES_ACTIVE=prod

USER app

EXPOSE 8080

# The app can take a while to start on small instances, hence the long start period.
# PORT is set by hosting platforms such as Render; it defaults to 8080.
HEALTHCHECK --interval=30s --timeout=5s --start-period=120s --retries=3 \
  CMD curl -fsS "http://localhost:${PORT:-8080}/health" || exit 1

ENTRYPOINT ["java","-jar","/app/app.jar"]
