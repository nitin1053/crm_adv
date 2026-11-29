package com.project.crm;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import com.project.crm.model.Role;
import com.project.crm.model.RoleEntity;
import com.project.crm.repo.RoleRepository;

import java.util.Arrays;

@SpringBootApplication
@EnableMethodSecurity

public class CrmApplication {

	public static void main(String[] args) {
		SpringApplication.run(CrmApplication.class, args);
	}

	@Bean
	CommandLineRunner seedRoles(RoleRepository roleRepository) {
		return args -> Arrays.stream(Role.values())
				.forEach(role -> roleRepository.findByName(role)
						.orElseGet(() -> roleRepository.save(new RoleEntity(role))));
	}

}
