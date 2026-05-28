package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.transaction.Transactional;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

import mth.models.Events;
import mth.models.EventCategories;
import mth.models.EventImages;
import mth.models.EventAttendees;
import mth.models.Registrations;
import mth.models.Users;
import mth.repository.EventsRepository;
import mth.repository.EventCategoriesRepository;
import mth.repository.EventImagesRepository;
import mth.repository.EventAttendeesRepository;
import mth.repository.RegistrationsRepository;
import mth.repository.UsersRepository;
import mth.services.EventService;
import mth.services.JwtService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/authservice")
public class EventsController {

    private static final String UPLOAD_DIR = "uploads/events/";

    @Autowired
    private EventsRepository eventsRepository;

    @Autowired
    private EventCategoriesRepository categoriesRepository;

    @Autowired
    private EventImagesRepository imagesRepository;

    @Autowired
    private EventAttendeesRepository attendeesRepository;

    @Autowired
    private RegistrationsRepository registrationsRepository;

    @Autowired
    private UsersRepository usersRepository;

    @Autowired
    private EventService eventService;

    @Autowired
    private JwtService jwtService;

    // ==================== Event CRUD Operations ====================

    /**
     * GET /authservice/events - List all events with optional filtering
     */
    @GetMapping("/events")
    public Map<String, Object> listEvents(
            @RequestParam(value = "interest", required = false) String interest,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "category", required = false) Long categoryId,
            @RequestParam(value = "eventType", required = false) String eventType,
            @RequestParam(value = "search", required = false) String search) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Events> events;

            if (search != null && !search.isEmpty()) {
                events = eventsRepository.searchEvents(search);
            } else if (interest != null && !interest.isEmpty()) {
                events = eventsRepository.findByInterest(interest);
            } else if (status != null && !status.isEmpty()) {
                events = eventsRepository.findByStatus(status);
            } else if (categoryId != null) {
                events = eventsRepository.findByCategoryId(categoryId);
            } else if (eventType != null && !eventType.isEmpty()) {
                events = eventsRepository.findByEventType(eventType);
            } else {
                events = eventsRepository.findUpcomingPublicEvents();
            }

            response.put("code", 200);
            response.put("events", events);
            response.put("count", events.size());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * GET /authservice/events/{id} - Get single event details
     */
    @GetMapping("/events/{id}")
    public Map<String, Object> getEvent(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Events> event = eventsRepository.findById(id);
            if (event.isPresent()) {
                response.put("code", 200);
                response.put("event", event.get());
                response.put("attendees", attendeesRepository.findByEventId(id));
                response.put("statistics", eventService.getEventStatistics(id));
            } else {
                response.put("code", 404);
                response.put("message", "Event not found");
            }
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * POST /authservice/events - Create new event
     */
    @PostMapping("/events")
    @Transactional
    public Map<String, Object> createEvent(
            @RequestHeader("Token") String token,
            @RequestBody Events eventData) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            Long userId = resolveUserId(payload);

            // Validate required fields
            if (eventData.getTitle() == null || eventData.getTitle().isEmpty()) {
                response.put("code", 400);
                response.put("message", "Event title is required");
                return response;
            }

            if (eventData.getStartDateTime() == null || eventData.getEndDateTime() == null) {
                response.put("code", 400);
                response.put("message", "Start and end date/time are required");
                return response;
            }

            if (eventData.getMaxParticipants() == null || eventData.getMaxParticipants() <= 0) {
                response.put("code", 400);
                response.put("message", "Max participants must be greater than 0");
                return response;
            }

            Events createdEvent = eventService.createEvent(eventData, userId);
            response.put("code", 201);
            response.put("message", "Event created successfully");
            response.put("event", createdEvent);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * PUT /authservice/events/{id} - Update event
     */
    @PutMapping("/events/{id}")
    @Transactional
    public Map<String, Object> updateEvent(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @RequestBody Events eventData) {
        Map<String, Object> response = new HashMap<>();
        try {
            jwtService.validateJWT(token);

            Optional<Events> existingEvent = eventsRepository.findById(id);
            if (!existingEvent.isPresent()) {
                response.put("code", 404);
                response.put("message", "Event not found");
                return response;
            }

            Events updatedEvent = eventService.updateEvent(id, eventData);
            response.put("code", 200);
            response.put("message", "Event updated successfully");
            response.put("event", updatedEvent);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * DELETE /authservice/events/{id} - Delete event
     */
    @DeleteMapping("/events/{id}")
    @Transactional
    public Map<String, Object> deleteEvent(
            @RequestHeader("Token") String token,
            @PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            jwtService.validateJWT(token);

            Optional<Events> event = eventsRepository.findById(id);
            if (!event.isPresent()) {
                response.put("code", 404);
                response.put("message", "Event not found");
                return response;
            }

            if (eventService.deleteEvent(id)) {
                response.put("code", 200);
                response.put("message", "Event deleted successfully");
            } else {
                response.put("code", 400);
                response.put("message", "Failed to delete event");
            }
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Attendee Management ====================

    /**
     * POST /authservice/events/{id}/attendees - Add attendee to event
     */
    @PostMapping("/events/{id}/attendees")
    @Transactional
    public Map<String, Object> addAttendee(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @RequestBody Map<String, Long> body) {
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            Long userId = body.get("user_id") != null ? body.get("user_id") : resolveUserId(payload);
            return eventService.addAttendee(id, userId);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("code", 500);
            response.put("message", e.getMessage());
            return response;
        }
    }

    /**
     * GET /authservice/events/{id}/attendees - Get all attendees for event
     */
    @GetMapping("/events/{id}/attendees")
    public Map<String, Object> getAttendees(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<EventAttendees> attendees = eventService.getEventAttendees(id);
            response.put("code", 200);
            response.put("attendees", attendees);
            response.put("count", attendees.size());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * DELETE /authservice/events/{id}/attendees/{userId} - Remove attendee
     */
    @DeleteMapping("/events/{id}/attendees/{userId}")
    @Transactional
    public Map<String, Object> removeAttendee(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            jwtService.validateJWT(token);

            Optional<Events> event = eventsRepository.findById(id);
            if (!event.isPresent()) {
                response.put("code", 404);
                response.put("message", "Event not found");
                return response;
            }

            if (eventService.removeAttendee(id, userId)) {
                response.put("code", 200);
                response.put("message", "Attendee removed successfully");
            } else {
                response.put("code", 404);
                response.put("message", "Attendee not found");
            }
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * POST /authservice/events/{id}/checkin/{userId} - Check in attendee
     */
    @PostMapping("/events/{id}/checkin/{userId}")
    @Transactional
    public Map<String, Object> checkInAttendee(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (eventService.checkInAttendee(id, userId)) {
                response.put("code", 200);
                response.put("message", "Attendee checked in successfully");
            } else {
                response.put("code", 404);
                response.put("message", "Attendee not found");
            }
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Image Upload ====================

    /**
     * POST /authservice/events/{id}/upload-banner - Upload event banner
     */
    @PostMapping("/events/{id}/upload-banner")
    @Transactional
    public Map<String, Object> uploadBanner(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            Long userId = resolveUserId(payload);

            Optional<Events> event = eventsRepository.findById(id);
            if (!event.isPresent()) {
                response.put("code", 404);
                response.put("message", "Event not found");
                return response;
            }

            String imagePath = saveUploadedFile(file);
            EventImages eventImage = eventService.uploadEventImage(
                    id, imagePath, "BANNER", imagePath, file.getSize(), file.getContentType(), userId);

            response.put("code", 200);
            response.put("message", "Banner uploaded successfully");
            response.put("image", eventImage);
        } catch (IOException e) {
            response.put("code", 500);
            response.put("message", "File upload failed: " + e.getMessage());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * POST /authservice/events/{id}/upload-image - Upload event gallery image
     */
    @PostMapping("/events/{id}/upload-image")
    @Transactional
    public Map<String, Object> uploadImage(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            Long userId = resolveUserId(payload);

            Optional<Events> event = eventsRepository.findById(id);
            if (!event.isPresent()) {
                response.put("code", 404);
                response.put("message", "Event not found");
                return response;
            }

            String imagePath = saveUploadedFile(file);
            EventImages eventImage = eventService.uploadEventImage(
                    id, imagePath, "GALLERY", imagePath, file.getSize(), file.getContentType(), userId);

            response.put("code", 200);
            response.put("message", "Image uploaded successfully");
            response.put("image", eventImage);
        } catch (IOException e) {
            response.put("code", 500);
            response.put("message", "File upload failed: " + e.getMessage());
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * GET /authservice/events/{id}/images - Get all event images
     */
    @GetMapping("/events/{id}/images")
    public Map<String, Object> getEventImages(
            @PathVariable Long id,
            @RequestParam(value = "type", required = false) String imageType) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<EventImages> images = eventService.getEventImages(id, imageType);
            response.put("code", 200);
            response.put("images", images);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Event Categories ====================

    /**
     * GET /authservice/categories - List all event categories
     */
    @GetMapping("/categories")
    public Map<String, Object> listCategories() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<EventCategories> categories = categoriesRepository.findAll();
            response.put("code", 200);
            response.put("categories", categories);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * POST /authservice/categories - Create event category
     */
    @PostMapping("/categories")
    @Transactional
    public Map<String, Object> createCategory(
            @RequestHeader("Token") String token,
            @RequestBody EventCategories category) {
        Map<String, Object> response = new HashMap<>();
        try {
            jwtService.validateJWT(token);

            category.setCreatedAt(LocalDateTime.now());
            EventCategories created = categoriesRepository.save(category);
            response.put("code", 201);
            response.put("message", "Category created successfully");
            response.put("category", created);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Recurring Events ====================

    /**
     * POST /authservice/events/recurring - Create recurring events
     */
    @PostMapping("/events/recurring")
    @Transactional
    public Map<String, Object> createRecurringEvents(
            @RequestHeader("Token") String token,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> response = new HashMap<>();
        try {
            jwtService.validateJWT(token);

            Events baseEvent = (Events) body.get("event");
            String recurrenceType = (String) body.get("recurrenceType");
            Integer interval = (Integer) body.get("interval");
            LocalDateTime endDate = LocalDateTime.parse((String) body.get("endDate"));

            List<Events> createdEvents = eventService.createRecurringEvents(baseEvent, recurrenceType, interval, endDate);

            response.put("code", 201);
            response.put("message", "Recurring events created successfully");
            response.put("count", createdEvents.size());
            response.put("events", createdEvents);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Organizer Events ====================

    /**
     * GET /authservice/my-events - Get organizer's events
     */
    @GetMapping("/my-events")
    public Map<String, Object> getMyEvents(@RequestHeader("Token") String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            Long userId = resolveUserId(payload);

            List<Events> events = eventService.getOrganizerEvents(userId);
            response.put("code", 200);
            response.put("events", events);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Event Statistics & Status ====================

    /**
     * GET /authservice/events/{id}/statistics - Get event statistics
     */
    @GetMapping("/events/{id}/statistics")
    public Map<String, Object> getEventStatistics(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> stats = eventService.getEventStatistics(id);
            response.put("code", 200);
            response.putAll(stats);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * PUT /authservice/events/{id}/status - Update event status
     */
    @PutMapping("/events/{id}/status")
    @Transactional
    public Map<String, Object> updateEventStatus(
            @RequestHeader("Token") String token,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        Map<String, Object> response = new HashMap<>();
        try {
            String newStatus = body.get("status");
            Optional<Events> event = eventsRepository.findById(id);

            if (!event.isPresent()) {
                response.put("code", 404);
                response.put("message", "Event not found");
                return response;
            }

            event.get().setStatus(newStatus);
            eventsRepository.save(event.get());

            response.put("code", 200);
            response.put("message", "Event status updated");
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    // ==================== Helper Methods ====================

    private Long resolveUserId(Map<String, Object> payload) throws Exception {
        Object id = payload.get("id");
        if (id instanceof Number) {
            return ((Number) id).longValue();
        }
        String email = (String) payload.get("username");
        if (email == null || email.isBlank()) {
            throw new Exception("Invalid token: user not identified");
        }
        Users user = (Users) usersRepository.findByEmail(email);
        if (user == null) {
            throw new Exception("User not found");
        }
        return user.getId();
    }

    private String saveUploadedFile(MultipartFile file) throws IOException {
        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs();
        }

        String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filepath = Paths.get(UPLOAD_DIR + filename);
        Files.write(filepath, file.getBytes());

        return UPLOAD_DIR + filename;
    }

    // ==================== Legacy Compatibility ====================

    /**
     * POST /authservice/registrations - Register for event (legacy)
     */
    @PostMapping("/registrations")
    @Transactional
    public Map<String, Object> registerForEvent(
            @RequestHeader("Token") String token,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            Long userId = resolveUserId(payload);

            Object eventIdObj = body.get("event_id");
            if (!(eventIdObj instanceof Number)) {
                response.put("code", 400);
                response.put("message", "event_id is required");
                return response;
            }
            Long eventId = ((Number) eventIdObj).longValue();
            return eventService.addAttendee(eventId, userId);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
            return response;
        }
    }

    /**
     * GET /authservice/registrations/my - List user's registrations (legacy)
     */
    @GetMapping("/registrations/my")
    public Map<String, Object> listMyRegistrations(@RequestHeader("Token") String token) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            String email = (String) payload.get("username");

            Users user = (Users) usersRepository.findByEmail(email);
            if (user == null) {
                response.put("code", 404);
                response.put("message", "User not found");
                return response;
            }

            List<Events> list = registrationsRepository.findMyRegisteredEvents(user.getId());
            response.put("code", 200);
            response.put("registrations", list);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    /**
     * DELETE /authservice/registrations/{eventId} - Cancel registration (legacy)
     */
    @DeleteMapping("/registrations/{eventId}")
    @Transactional
    public Map<String, Object> cancelRegistration(
            @RequestHeader("Token") String token,
            @PathVariable Long eventId) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> payload = jwtService.validateJWT(token);
            String email = (String) payload.get("username");

            Users user = (Users) usersRepository.findByEmail(email);
            if (user == null) {
                response.put("code", 404);
                response.put("message", "User not found");
                return response;
            }

            if (eventService.removeAttendee(eventId, user.getId())) {
                response.put("code", 200);
                response.put("message", "Registration cancelled successfully");
            } else {
                response.put("code", 404);
                response.put("message", "Registration not found");
            }
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }
}
