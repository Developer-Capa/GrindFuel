package dev.capa.grindfuel.web.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.core.io.Resource;

@ConfigurationProperties(prefix = "grindfuel.security.jwt")
public record JwtProperties(
        Resource privateKey,
        Resource publicKey,
        long accessTokenTtl,
        long refreshTokenTtl
) {
}
