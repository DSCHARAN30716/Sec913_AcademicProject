package mth.repository;

import mth.models.Registrations;
import mth.models.Events;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RegistrationsRepository extends JpaRepository<Registrations, Long> {

    List<Registrations> findByUserIdAndEventId(Long userId, Long eventId);

    @Query("SELECT e FROM Registrations r JOIN Events e ON r.eventId = e.id WHERE r.userId = :userId AND e.datetime = :datetime")
    List<Events> findConflictingEvents(@Param("userId") Long userId, @Param("datetime") LocalDateTime datetime);

    @Query("SELECT e FROM Registrations r JOIN Events e ON r.eventId = e.id WHERE r.userId = :userId ORDER BY e.datetime ASC")
    List<Events> findMyRegisteredEvents(@Param("userId") Long userId);
}
