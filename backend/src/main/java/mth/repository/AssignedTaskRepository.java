package mth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import mth.models.AssignedTask;

@Repository
public interface AssignedTaskRepository extends JpaRepository<AssignedTask, Long> {
}
