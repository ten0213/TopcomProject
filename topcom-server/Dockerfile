# syntax=docker/dockerfile:1

# 1. Base stage for dependencies
FROM eclipse-temurin:25-jdk-noble as deps
WORKDIR /build
COPY --chmod=0755 mvnw mvnw
COPY .mvn/ .mvn/
# Download dependencies - using cache mount to speed up subsequent builds
RUN --mount=type=bind,source=pom.xml,target=pom.xml \
    --mount=type=cache,target=/root/.m2 \
    ./mvnw dependency:go-offline -DskipTests

# 2. Package stage
FROM deps as package
WORKDIR /build
COPY ./src src/
RUN --mount=type=bind,source=pom.xml,target=pom.xml \
    --mount=type=cache,target=/root/.m2 \
    ./mvnw package -DskipTests && \
    mv target/$(./mvnw help:evaluate -Dexpression=project.artifactId -q -DforceStdout)-$(./mvnw help:evaluate -Dexpression=project.version -q -DforceStdout).jar target/app.jar

# 3. Extract stage for Layered Jar
FROM package as extract
WORKDIR /build
RUN java -Djarmode=layertools -jar target/app.jar extract --destination target/extracted

# 4. Final runtime stage
FROM eclipse-temurin:25-jre-noble as final
WORKDIR /app

# Create a non-privileged user
RUN addgroup --system --gid 1001 javauser && \
    adduser --system --uid 1001 --ingroup javauser --shell /bin/sh javauser

# Copy layers from extract stage
COPY --from=extract --chown=javauser:javauser /build/target/extracted/dependencies/ ./
COPY --from=extract --chown=javauser:javauser /build/target/extracted/spring-boot-loader/ ./
COPY --from=extract --chown=javauser:javauser /build/target/extracted/snapshot-dependencies/ ./
COPY --from=extract --chown=javauser:javauser /build/target/extracted/application/ ./

# Copy local data directory and create uploads directory
COPY --chown=javauser:javauser data/ ./data/
RUN mkdir -p uploads && \
    chown -R javauser:javauser /app

# Switch to non-privileged user
USER javauser

EXPOSE 8088

ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
