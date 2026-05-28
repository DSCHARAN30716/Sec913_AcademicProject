package mth.services;

import mth.models.Events;
import mth.models.EventCategories;
import mth.models.EventImages;
import mth.models.EventAttendees;
import mth.models.Users;
import mth.repository.EventsRepository;
import mth.repository.EventCategoriesRepository;
import mth.repository.EventImagesRepository;
import mth.repository.EventAttendeesRepository;
import mth.repository.UsersRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.HashMap;
import java.util.Map;

@Service
public class EventService {

    @Autowired
    private EventsRepository eventsRepository;

    @Autowired
    private EventCategoriesRepository categoriesRepository;

    @Autowired
    private EventImagesRepository imagesRepository;

    @Autowired
    private EventAttendeesRepository attendeesRepository;

    @Autowired
    private UsersRepository usersRepository;

    /**
     * Create a new event
     */
    @Transactional
    public Events createEvent(Events event, Long organizerId) {
        event.setOrganizerId(organizerId);
        event.setCreatedAt(LocalDateTime.now());
        event.setUpdatedAt(LocalDateTime.now());
        event.setCurrentParticipants(0);
        if (event.getStatus() == null) {
            event.setStatus("UPCOMING");
        }
        if (event.getVisibility() == null) {
            event.setVisibility("PUBLIC");
        }
        if (event.getStartDateTime() == null && event.getDatetime() != null) {
            event.setStartDateTime(event.getDatetime());
        }
        if (event.getEndDateTime() == null && event.getStartDateTime() != null) {
            event.setEndDateTime(event.getStartDateTime().plusHours(1));
        }
        if (event.getDatetime() == null && event.getStartDateTime() != null) {
            event.setDatetime(event.getStartDateTime());
        }
        if (event.getVenue() == null || event.getVenue().isBlank()) {
            event.setVenue(event.getLocation() != null ? event.getLocation() : "TBD");
        }
        return eventsRepository.save(event);
    }

    /**
     * Update an existing event
     */
    @Transactional
    public Events updateEvent(Long eventId, Events eventDetails) {
        Optional<Events> existingEvent = eventsRepository.findById(eventId);
        if (existingEvent.isPresent()) {
            Events event = existingEvent.get();
            if (eventDetails.getTitle() != null) event.setTitle(eventDetails.getTitle());
            if (eventDetails.getDescription() != null) event.setDescription(eventDetails.getDescription());
            if (eventDetails.getStartDateTime() != null) event.setStartDateTime(eventDetails.getStartDateTime());
            if (eventDetails.getEndDateTime() != null) event.setEndDateTime(eventDetails.getEndDateTime());
            if (eventDetails.getVenue() != null) event.setVenue(eventDetails.getVenue());
            if (eventDetails.getCategory() != null) event.setCategory(eventDetails.getCategory());
            if (eventDetails.getMaxParticipants() != null) event.setMaxParticipants(eventDetails.getMaxParticipants());
            if (eventDetails.getStatus() != null) event.setStatus(eventDetails.getStatus());
            if (eventDetails.getVisibility() != null) event.setVisibility(eventDetails.getVisibility());
            if (eventDetails.getEventType() != null) event.setEventType(eventDetails.getEventType());
            if (eventDetails.getRecurrenceType() != null) event.setRecurrenceType(eventDetails.getRecurrenceType());
            if (eventDetails.getRecurrenceInterval() != null) event.setRecurrenceInterval(eventDetails.getRecurrenceInterval());
            if (eventDetails.getRecurrenceEndDate() != null) event.setRecurrenceEndDate(eventDetails.getRecurrenceEndDate());
            event.setUpdatedAt(LocalDateTime.now());
            return eventsRepository.save(event);
        }
        return null;
    }

    /**
     * Delete an event and its related data
     */
    @Transactional
    public boolean deleteEvent(Long eventId) {
        if (eventsRepository.existsById(eventId)) {
            // Delete images
            List<EventImages> images = imagesRepository.findByEventId(eventId);
            imagesRepository.deleteAll(images);

            // Delete attendees
            List<EventAttendees> attendees = attendeesRepository.findByEventId(eventId);
            attendeesRepository.deleteAll(attendees);

            // Delete event
            eventsRepository.deleteById(eventId);
            return true;
        }
        return false;
    }

    /**
     * Add attendee to event with capacity check
     */
    @Transactional
    public Map<String, Object> addAttendee(Long eventId, Long userId) {
        Map<String, Object> response = new HashMap<>();
        
        Optional<Events> eventOpt = eventsRepository.findById(eventId);
        Optional<Users> userOpt = usersRepository.findById(userId);

        if (!eventOpt.isPresent()) {
            response.put("code", 404);
            response.put("message", "Event not found");
            return response;
        }

        if (!userOpt.isPresent()) {
            response.put("code", 404);
            response.put("message", "User not found");
            return response;
        }

        Events event = eventOpt.get();
        Users user = userOpt.get();

        // Check if already registered
        Optional<EventAttendees> existing = attendeesRepository.findByEventIdAndUserId(eventId, userId);
        if (existing.isPresent()) {
            response.put("code", 409);
            response.put("message", "User already registered for this event");
            return response;
        }

        // Check capacity
        long currentCount = attendeesRepository.countByEventIdAndAttendanceStatus(eventId, "REGISTERED");
        if (currentCount >= event.getMaxParticipants()) {
            response.put("code", 400);
            response.put("message", "Event is at full capacity");
            return response;
        }

        // Add attendee
        EventAttendees attendee = new EventAttendees();
        attendee.setEvent(event);
        attendee.setUser(user);
        attendee.setRegisteredAt(LocalDateTime.now());
        attendee.setAttendanceStatus("REGISTERED");

        attendeesRepository.save(attendee);
        event.setCurrentParticipants((int) (currentCount + 1));
        eventsRepository.save(event);

        response.put("code", 200);
        response.put("message", "Attendee added successfully");
        return response;
    }

    /**
     * Remove attendee from event
     */
    @Transactional
    public boolean removeAttendee(Long eventId, Long userId) {
        Optional<EventAttendees> attendee = attendeesRepository.findByEventIdAndUserId(eventId, userId);
        if (attendee.isPresent()) {
            attendeesRepository.delete(attendee.get());
            Optional<Events> event = eventsRepository.findById(eventId);
            if (event.isPresent()) {
                long count = attendeesRepository.countByEventIdAndAttendanceStatus(eventId, "REGISTERED");
                event.get().setCurrentParticipants((int) count);
                eventsRepository.save(event.get());
            }
            return true;
        }
        return false;
    }

    /**
     * Get all attendees for an event
     */
    public List<EventAttendees> getEventAttendees(Long eventId) {
        return attendeesRepository.findByEventId(eventId);
    }

    /**
     * Upload event image
     */
    @Transactional
    public EventImages uploadEventImage(Long eventId, String imagePath, String imageType, String imageUrl, Long fileSize, String mimeType, Long uploadedBy) {
        Optional<Events> event = eventsRepository.findById(eventId);
        if (event.isPresent()) {
            EventImages image = new EventImages();
            image.setEvent(event.get());
            image.setImagePath(imagePath);
            image.setImageType(imageType);
            image.setImageUrl(imageUrl);
            image.setFileSize(fileSize);
            image.setMimeType(mimeType);
            image.setUploadedBy(uploadedBy);
            image.setUploadedAt(LocalDateTime.now());

            // If this is a banner, set it as the event's banner
            if ("BANNER".equals(imageType)) {
                event.get().setBannerImagePath(imageUrl);
                eventsRepository.save(event.get());
            }

            return imagesRepository.save(image);
        }
        return null;
    }

    /**
     * Get event images by type
     */
    public List<EventImages> getEventImages(Long eventId, String imageType) {
        Optional<Events> event = eventsRepository.findById(eventId);
        if (event.isPresent()) {
            if (imageType != null) {
                return imagesRepository.findByEventAndImageType(event.get(), imageType);
            } else {
                return imagesRepository.findByEvent(event.get());
            }
        }
        return List.of();
    }

    /**
     * Create recurring events
     */
    @Transactional
    public List<Events> createRecurringEvents(Events baseEvent, String recurrenceType, Integer interval, LocalDateTime endDate) {
        List<Events> createdEvents = new java.util.ArrayList<>();
        
        LocalDateTime currentStart = baseEvent.getStartDateTime();
        LocalDateTime currentEnd = baseEvent.getEndDateTime();

        while (currentStart.isBefore(endDate)) {
            Events recurringEvent = new Events();
            recurringEvent.setTitle(baseEvent.getTitle());
            recurringEvent.setDescription(baseEvent.getDescription());
            recurringEvent.setStartDateTime(currentStart);
            recurringEvent.setEndDateTime(currentEnd);
            recurringEvent.setVenue(baseEvent.getVenue());
            recurringEvent.setCategory(baseEvent.getCategory());
            recurringEvent.setMaxParticipants(baseEvent.getMaxParticipants());
            recurringEvent.setStatus("UPCOMING");
            recurringEvent.setVisibility(baseEvent.getVisibility());
            recurringEvent.setEventType(baseEvent.getEventType());
            recurringEvent.setOrganizerId(baseEvent.getOrganizerId());
            recurringEvent.setRecurrenceType(recurrenceType);
            recurringEvent.setRecurrenceInterval(interval);
            recurringEvent.setCreatedAt(LocalDateTime.now());
            recurringEvent.setUpdatedAt(LocalDateTime.now());
            recurringEvent.setCurrentParticipants(0);

            createdEvents.add(eventsRepository.save(recurringEvent));

            // Calculate next occurrence
            switch (recurrenceType.toUpperCase()) {
                case "DAILY":
                    currentStart = currentStart.plusDays(interval != null ? interval : 1);
                    currentEnd = currentEnd.plusDays(interval != null ? interval : 1);
                    break;
                case "WEEKLY":
                    currentStart = currentStart.plusWeeks(interval != null ? interval : 1);
                    currentEnd = currentEnd.plusWeeks(interval != null ? interval : 1);
                    break;
                case "MONTHLY":
                    currentStart = currentStart.plusMonths(interval != null ? interval : 1);
                    currentEnd = currentEnd.plusMonths(interval != null ? interval : 1);
                    break;
                default:
                    break;
            }
        }

        return createdEvents;
    }

    /**
     * Check in attendee
     */
    @Transactional
    public boolean checkInAttendee(Long eventId, Long userId) {
        Optional<EventAttendees> attendee = attendeesRepository.findByEventIdAndUserId(eventId, userId);
        if (attendee.isPresent()) {
            attendee.get().setCheckedInAt(LocalDateTime.now());
            attendee.get().setAttendanceStatus("ATTENDED");
            attendeesRepository.save(attendee.get());
            return true;
        }
        return false;
    }

    /**
     * Get event statistics
     */
    public Map<String, Object> getEventStatistics(Long eventId) {
        Map<String, Object> stats = new HashMap<>();
        
        Optional<Events> event = eventsRepository.findById(eventId);
        if (event.isPresent()) {
            long totalRegistered = attendeesRepository.countByEventIdAndAttendanceStatus(eventId, "REGISTERED");
            long attended = attendeesRepository.countByEventIdAndAttendanceStatus(eventId, "ATTENDED");
            long cancelled = attendeesRepository.countByEventIdAndAttendanceStatus(eventId, "CANCELLED");

            stats.put("totalRegistered", totalRegistered);
            stats.put("attended", attended);
            stats.put("cancelled", cancelled);
            stats.put("maxCapacity", event.get().getMaxParticipants());
            stats.put("percentageFilled", (totalRegistered * 100) / event.get().getMaxParticipants());
        }

        return stats;
    }

    /**
     * Get upcoming events
     */
    public List<Events> getUpcomingEvents(int limit) {
        List<Events> events = eventsRepository.findUpcomingPublicEvents();
        return events.stream().limit(limit).toList();
    }

    /**
     * Get ongoing events
     */
    public List<Events> getOngoingEvents() {
        return eventsRepository.findOngoingEvents();
    }

    /**
     * Update event status based on datetime
     */
    @Transactional
    public void updateEventStatus(Long eventId) {
        Optional<Events> eventOpt = eventsRepository.findById(eventId);
        if (eventOpt.isPresent()) {
            Events event = eventOpt.get();
            LocalDateTime now = LocalDateTime.now();

            if ("CANCELLED".equals(event.getStatus())) {
                return; // Don't change cancelled events
            }

            if (now.isBefore(event.getStartDateTime())) {
                event.setStatus("UPCOMING");
            } else if (now.isAfter(event.getStartDateTime()) && now.isBefore(event.getEndDateTime())) {
                event.setStatus("ONGOING");
            } else if (now.isAfter(event.getEndDateTime())) {
                event.setStatus("COMPLETED");
            }

            eventsRepository.save(event);
        }
    }

    /**
     * Get organizer's events
     */
    public List<Events> getOrganizerEvents(Long organizerId) {
        return eventsRepository.findByOrganizerId(organizerId);
    }

    /**
     * Search events
     */
    public List<Events> searchEvents(String query) {
        return eventsRepository.searchEvents(query);
    }
}
