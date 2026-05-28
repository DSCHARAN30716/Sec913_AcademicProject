package mth.repository;

import mth.models.Events;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventsRepository extends JpaRepository<Events, Long> {
    
    @Query("SELECT e FROM Events e WHERE LOWER(e.title) LIKE LOWER(CONCAT('%', :interest, '%')) OR LOWER(e.location) LIKE LOWER(CONCAT('%', :interest, '%')) OR LOWER(e.interests) LIKE LOWER(CONCAT('%', :interest, '%')) ORDER BY e.startDateTime ASC")
    List<Events> findByInterest(@Param("interest") String interest);

    @Query("SELECT e FROM Events e WHERE e.location = :location AND e.datetime = :datetime")
    List<Events> findByLocationAndDatetime(@Param("location") String location, @Param("datetime") LocalDateTime datetime);

    @Query("SELECT e FROM Events e WHERE e.organizerId = :organizerId ORDER BY e.startDateTime DESC")
    List<Events> findByOrganizerId(@Param("organizerId") Long organizerId);

    @Query("SELECT e FROM Events e WHERE e.status = :status ORDER BY e.startDateTime ASC")
    List<Events> findByStatus(@Param("status") String status);

    @Query("SELECT e FROM Events e WHERE e.visibility = :visibility ORDER BY e.startDateTime DESC")
    List<Events> findByVisibility(@Param("visibility") String visibility);

    @Query("SELECT e FROM Events e WHERE e.category.id = :categoryId ORDER BY e.startDateTime DESC")
    List<Events> findByCategoryId(@Param("categoryId") Long categoryId);

    @Query("SELECT e FROM Events e WHERE e.startDateTime BETWEEN :start AND :end ORDER BY e.startDateTime ASC")
    List<Events> findEventsBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT e FROM Events e WHERE e.eventType = :eventType ORDER BY e.startDateTime DESC")
    List<Events> findByEventType(@Param("eventType") String eventType);

    @Query("SELECT e FROM Events e WHERE e.title LIKE LOWER(CONCAT('%', :query, '%')) OR e.description LIKE LOWER(CONCAT('%', :query, '%')) ORDER BY e.startDateTime DESC")
    List<Events> searchEvents(@Param("query") String query);

    @Query("SELECT e FROM Events e WHERE e.status = 'UPCOMING' AND e.visibility = 'PUBLIC' ORDER BY e.startDateTime ASC")
    List<Events> findUpcomingPublicEvents();

    @Query("SELECT e FROM Events e WHERE e.startDateTime <= CURRENT_TIMESTAMP AND e.endDateTime >= CURRENT_TIMESTAMP")
    List<Events> findOngoingEvents();
}
