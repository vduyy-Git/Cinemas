package com.cinemas.config;

import java.nio.charset.StandardCharsets;
import java.text.ParseException;
import java.util.List;
import java.util.Map;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.SecurityFilterChain;
import com.nimbusds.jwt.SignedJWT;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") List<String> allowedOrigins) {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept"));
        configuration.setExposedHeaders(List.of("Location"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    JwtDecoder jwtDecoder(@Value("${supabase.jwt-secret:}") String secret,
            @Value("${supabase.jwks-uri:}") String jwksUri) {
        JwtDecoder hs256Decoder = null;
        if (!secret.isBlank()) {
            byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
            if (bytes.length < 32) {
                throw new IllegalStateException("JWT_SECRET must be at least 32 bytes for HS256");
            }
            SecretKey signingKey = new SecretKeySpec(bytes, "HmacSHA256");
            hs256Decoder = NimbusJwtDecoder.withSecretKey(signingKey)
                    .macAlgorithm(org.springframework.security.oauth2.jose.jws.MacAlgorithm.HS256)
                    .build();
        }

        JwtDecoder asymmetricDecoder = null;
        if (!jwksUri.isBlank()) {
            asymmetricDecoder = NimbusJwtDecoder.withJwkSetUri(jwksUri)
                    .jwsAlgorithms(algorithms -> {
                        algorithms.add(SignatureAlgorithm.RS256);
                        algorithms.add(SignatureAlgorithm.ES256);
                    })
                    .build();
        }

        if (hs256Decoder == null && asymmetricDecoder == null) {
            throw new IllegalStateException(
                    "Set SUPABASE_JWKS_URI for asymmetric signing keys or a 32+ byte JWT_SECRET for HS256");
        }

        JwtDecoder finalHs256Decoder = hs256Decoder;
        JwtDecoder finalAsymmetricDecoder = asymmetricDecoder;
        return token -> {
            final String algorithm;
            try {
                algorithm = SignedJWT.parse(token).getHeader().getAlgorithm().getName();
            } catch (ParseException exception) {
                throw new BadJwtException("Malformed JWT", exception);
            }

            if ("HS256".equals(algorithm) && finalHs256Decoder != null) {
                return finalHs256Decoder.decode(token);
            }
            if (("ES256".equals(algorithm) || "RS256".equals(algorithm))
                    && finalAsymmetricDecoder != null) {
                return finalAsymmetricDecoder.decode(token);
            }
            throw new BadJwtException("Unsupported or unconfigured JWT signing algorithm");
        };
    }

    @Bean
    Converter<Jwt, ? extends AbstractAuthenticationToken> supabaseJwtAuthenticationConverter() {
        return jwt -> {
            Object appMetadata = jwt.getClaims().get("app_metadata");
            Object claimRole = appMetadata instanceof Map<?, ?> metadata ? metadata.get("role") : null;
            String role = claimRole == null ? "user" : String.valueOf(claimRole);
            List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));
            return new JwtAuthenticationToken(jwt, authorities, jwt.getSubject());
        };
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http,
            Converter<Jwt, ? extends AbstractAuthenticationToken> supabaseJwtAuthenticationConverter)
            throws Exception {
        return http.csrf(csrf -> csrf.disable())
                .cors(cors -> {
                })
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/movies/**", "/banners/**", "/comments/**", "/api/ai/**", "/vip/movies",
                                "/vip/check/**",
                                "/notifications/public",
                                "/actuator/health")
                        .permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> jwt.jwtAuthenticationConverter(
                        supabaseJwtAuthenticationConverter)))
                .build();
    }
}
