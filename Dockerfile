FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copy the built jar to the container
COPY target/*.jar app.jar

# Run the jar file
ENTRYPOINT ["java", "-jar", "app.jar"]
