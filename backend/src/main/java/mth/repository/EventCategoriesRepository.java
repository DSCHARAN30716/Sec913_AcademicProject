package mth.repository;

import mth.models.EventCategories;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface EventCategoriesRepository extends JpaRepository<EventCategories, Long> {
    Optional<EventCategories> findByName(String name);
    List<EventCategories> findAll();
}
