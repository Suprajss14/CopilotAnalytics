package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@EnableScheduling
public class DemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}

	@Bean
	CommandLineRunner initAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			if (!userRepository.existsByEmployeeId("ADMIN001")) {
				User admin = new User();
				admin.setEmployeeId("ADMIN001");
				admin.setEmail("admin@company.com");
				admin.setPassword(passwordEncoder.encode("admin123"));
				admin.setAdmin(true);
				userRepository.save(admin);
				System.out.println("Default Admin created: ID = ADMIN001, Pass = admin123");
			}
		};
	}
}
