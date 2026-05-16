package com.pocketatm.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.Collections;

/**
 * PocketATM API Gateway Application
 * 
 * Main entry point for the Spring Cloud Gateway that handles:
 * - Request routing to microservices
 * - Rate limiting and throttling
 * - Circuit breaker patterns
 * - Security and authentication
 * - CORS configuration
 * - SSL termination
 * 
 * @author PocketATM Team
 * @version 1.0.0
 */
@SpringBootApplication
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }

    /**
     * Configure CORS for the gateway
     * Allows cross-origin requests from Angular and React Native apps
     */
    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        corsConfig.setAllowedOrigins(Arrays.asList(
            "http://localhost:4200",  // Angular dev
            "http://localhost:3000",  // React Native dev
            "https://pocketatm.com",  // Production web
            "https://app.pocketatm.com"  // Production mobile
        ));
        corsConfig.setMaxAge(3600L);
        corsConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        corsConfig.setAllowedHeaders(Collections.singletonList("*"));
        corsConfig.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        return new CorsWebFilter(source);
    }

    /**
     * Custom route locator for fallback routes
     * Provides graceful degradation when services are unavailable
     */
    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            // Health check route
            .route("health_route", r -> r
                .path("/health")
                .uri("http://localhost:8080"))
            
            // Fallback routes for circuit breaker
            .route("user_service_fallback", r -> r
                .path("/fallback/user-service")
                .uri("forward:/fallback"))
            
            .route("account_service_fallback", r -> r
                .path("/fallback/account-service")
                .uri("forward:/fallback"))
            
            .route("card_service_fallback", r -> r
                .path("/fallback/card-service")
                .uri("forward:/fallback"))
            
            .route("transaction_service_fallback", r -> r
                .path("/fallback/transaction-service")
                .uri("forward:/fallback"))
            
            .route("notification_service_fallback", r -> r
                .path("/fallback/notification-service")
                .uri("forward:/fallback"))
            
            .build();
    }
}

// Made with Bob
