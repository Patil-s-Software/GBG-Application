package com.patil.gbg.user.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.util.Date;

@Entity
@Table(name = "users")
@NoArgsConstructor
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String full_name;

    @Column(nullable = false,
            columnDefinition = "varchar(255) default 'default-avatar.svg'")
    private String avatar_url = "default-avatar.svg";

    @Column(nullable = true, length = 10, unique = true)
    private String mobile_number;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Date created_at;
}
