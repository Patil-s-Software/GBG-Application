package com.patil.gbg.repository;

import com.patil.gbg.entities.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    boolean existsByUsername(@NotBlank(message = "Email is required") @Email(message = "Please enter a valid email address") String email);

    User getUserById(Long createdBy);
}

