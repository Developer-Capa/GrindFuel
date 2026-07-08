package dev.capa.grindfuel.web;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "dev.capa.grindfuel")
@EntityScan(basePackages = {"dev.capa.grindfuel.core.entity", "dev.capa.grindfuel.core.converter"})
@EnableJpaRepositories(basePackages = "dev.capa.grindfuel.persistence.repository")
public class GrindFuelApplication {

    public static void main(String[] args) {
        SpringApplication.run(GrindFuelApplication.class, args);
    }
}
