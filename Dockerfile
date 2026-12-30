# Build the React app
FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Build the Spring Boot JAR with the React files inside
FROM maven:3.9-eclipse-temurin-17 AS jar
WORKDIR /app
COPY backend/pom.xml ./
COPY backend/src ./src
COPY --from=web /web/dist ./src/main/resources/static
RUN mvn -q package -DskipTests

# Run it
FROM eclipse-temurin:17-jre
COPY --from=jar /app/target/*.jar /app.jar
CMD ["java", "-XX:MaxRAMPercentage=70", "-jar", "/app.jar"]