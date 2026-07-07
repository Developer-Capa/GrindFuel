FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY backend/ .
RUN ./mvnw clean package -DskipTests --batch-mode --no-transfer-progress 2>/dev/null || \
    (apk add --no-cache maven && mvn clean package -DskipTests --batch-mode --no-transfer-progress)

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/grindfuel-web/target/grindfuel-web-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
