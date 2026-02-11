package com.patil.gbg.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Entity
@Table(name = "settlements")
@NoArgsConstructor
@Data
public class Settlement {

    @Id
    private Integer id;

    private Integer group_id;

    private Integer payer_id;

    private Integer payee_id;

    private Double amount;

    private Date created_at;
}
