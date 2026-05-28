package mth.repository;

import mth.models.EventImages;
import mth.models.Events;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventImagesRepository extends JpaRepository<EventImages, Long> {
    List<EventImages> findByEvent(Events event);
    List<EventImages> findByEventAndImageType(Events event, String imageType);
    List<EventImages> findByEventId(Long eventId);
}
