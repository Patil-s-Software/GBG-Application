package com.patil.gbg.repository;

import com.patil.gbg.entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GroupRepository extends JpaRepository<Group,Long> {

   boolean existsByCreatedByAndNameIgnoreCase(Long createdBy, String groupName);

}
