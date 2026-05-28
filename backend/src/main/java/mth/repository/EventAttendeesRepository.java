package mth.repository;

import mth.models.EventAttendees;
import mth.models.Events;
import mth.models.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EventAttendeesRepository extends JpaRepository<EventAttendees, Long> {
    List<EventAttendees> findByEvent(Events event);
    List<EventAttendees> findByEventId(Long eventId);
    List<EventAttendees> findByUser(Users user);
    List<EventAttendees> findByUserId(Long userId);
    Optional<EventAttendees> findByEventAndUser(Events event, Users user);
    Optional<EventAttendees> findByEventIdAndUserId(Long eventId, Long userId);
    long countByEventId(Long eventId);
    long countByEventIdAndAttendanceStatus(Long eventId, String status);
}
