import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import ImageUploadComponent from './ImageUploadComponent';
import RichTextEditor from './RichTextEditor';
import eventService from '../services/eventService';
import './EventCreationModal.css';

const EventCreationModal = ({ isOpen, onClose, onSuccess, editingEvent = null, categories = [] }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDateTime: '',
    endDateTime: '',
    venue: '',
    categoryId: '',
    maxParticipants: '',
    eventType: 'OFFLINE',
    visibility: 'PUBLIC',
    status: 'UPCOMING',
    recurrenceType: 'NONE',
    recurrenceInterval: 1,
    recurrenceEndDate: '',
  });

  useEffect(() => {
    if (editingEvent) {
      setFormData({
        title: editingEvent.title || '',
        description: editingEvent.description || '',
        startDateTime: editingEvent.startDateTime || '',
        endDateTime: editingEvent.endDateTime || '',
        venue: editingEvent.venue || '',
        categoryId: editingEvent.category?.id || '',
        maxParticipants: editingEvent.maxParticipants || '',
        eventType: editingEvent.eventType || 'OFFLINE',
        visibility: editingEvent.visibility || 'PUBLIC',
        status: editingEvent.status || 'UPCOMING',
        recurrenceType: editingEvent.recurrenceType || 'NONE',
        recurrenceInterval: editingEvent.recurrenceInterval || 1,
        recurrenceEndDate: editingEvent.recurrenceEndDate || '',
      });
      if (editingEvent.bannerImagePath) {
        setBannerPreview(editingEvent.bannerImagePath);
      }
    } else {
      resetForm();
    }
  }, [editingEvent, isOpen]);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      startDateTime: '',
      endDateTime: '',
      venue: '',
      categoryId: '',
      maxParticipants: '',
      eventType: 'OFFLINE',
      visibility: 'PUBLIC',
      status: 'UPCOMING',
      recurrenceType: 'NONE',
      recurrenceInterval: 1,
      recurrenceEndDate: '',
    });
    setBannerFile(null);
    setBannerPreview(null);
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDescriptionChange = (content) => {
    setFormData((prev) => ({
      ...prev,
      description: content,
    }));
  };

  const handleBannerUpload = (file, preview) => {
    setBannerFile(file);
    setBannerPreview(preview);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!formData.title.trim()) {
        setError('Event title is required');
        setLoading(false);
        return;
      }

      if (!formData.startDateTime || !formData.endDateTime) {
        setError('Start and end date/time are required');
        setLoading(false);
        return;
      }

      if (!formData.maxParticipants || formData.maxParticipants <= 0) {
        setError('Max participants must be greater than 0');
        setLoading(false);
        return;
      }

      const startDateTime = new Date(formData.startDateTime);
      const endDateTime = new Date(formData.endDateTime);

      if (endDateTime <= startDateTime) {
        setError('End date/time must be after start date/time');
        setLoading(false);
        return;
      }

      const eventPayload = {
        title: formData.title,
        description: formData.description,
        startDateTime: formData.startDateTime,
        endDateTime: formData.endDateTime,
        venue: formData.venue,
        maxParticipants: parseInt(formData.maxParticipants),
        eventType: formData.eventType,
        visibility: formData.visibility,
        status: formData.status,
        recurrenceType: formData.recurrenceType,
        recurrenceInterval: formData.recurrenceType !== 'NONE' ? parseInt(formData.recurrenceInterval) : null,
        recurrenceEndDate: formData.recurrenceType !== 'NONE' ? formData.recurrenceEndDate : null,
      };

      if (formData.categoryId) {
        eventPayload.categoryId = parseInt(formData.categoryId);
      }

      let response;
      if (editingEvent) {
        response = await eventService.updateEvent(editingEvent.id, eventPayload);
      } else {
        response = await eventService.createEvent(eventPayload);
      }

      if (response.data.code === 200 || response.data.code === 201) {
        const eventId = editingEvent?.id || response.data.event.id;

        // Upload banner if provided
        if (bannerFile) {
          await eventService.uploadBanner(eventId, bannerFile);
        }

        onSuccess(response.data.event);
        resetForm();
        onClose();
      } else {
        setError(response.data.message || 'Failed to save event');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
          <button className="close-btn" onClick={onClose}>
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="event-form">
          {error && <div className="error-alert">{error}</div>}

          <div className="form-section">
            <h3>Event Basics</h3>

            <div className="form-group">
              <label htmlFor="title">Event Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter event title"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="eventType">Event Type *</label>
                <select
                  id="eventType"
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleInputChange}
                >
                  <option value="OFFLINE">Offline</option>
                  <option value="ONLINE">Online</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="visibility">Visibility *</label>
                <select
                  id="visibility"
                  name="visibility"
                  value={formData.visibility}
                  onChange={handleInputChange}
                >
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Event Description</label>
              <RichTextEditor
                value={formData.description}
                onChange={handleDescriptionChange}
                placeholder="Enter event description..."
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Event Details</h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDateTime">Start Date & Time *</label>
                <input
                  type="datetime-local"
                  id="startDateTime"
                  name="startDateTime"
                  value={formData.startDateTime}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="endDateTime">End Date & Time *</label>
                <input
                  type="datetime-local"
                  id="endDateTime"
                  name="endDateTime"
                  value={formData.endDateTime}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="venue">Venue/Location</label>
                <input
                  type="text"
                  id="venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleInputChange}
                  placeholder="Enter event venue or location"
                />
              </div>

              <div className="form-group">
                <label htmlFor="maxParticipants">Max Participants *</label>
                <input
                  type="number"
                  id="maxParticipants"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleInputChange}
                  placeholder="Enter maximum participants"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="categoryId">Category</label>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section">
            <h3>Recurrence (Optional)</h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="recurrenceType">Recurrence Type</label>
                <select
                  id="recurrenceType"
                  name="recurrenceType"
                  value={formData.recurrenceType}
                  onChange={handleInputChange}
                >
                  <option value="NONE">None</option>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                </select>
              </div>

              {formData.recurrenceType !== 'NONE' && (
                <div className="form-group">
                  <label htmlFor="recurrenceInterval">Interval</label>
                  <input
                    type="number"
                    id="recurrenceInterval"
                    name="recurrenceInterval"
                    value={formData.recurrenceInterval}
                    onChange={handleInputChange}
                    min="1"
                  />
                </div>
              )}
            </div>

            {formData.recurrenceType !== 'NONE' && (
              <div className="form-group">
                <label htmlFor="recurrenceEndDate">Recurrence End Date</label>
                <input
                  type="datetime-local"
                  id="recurrenceEndDate"
                  name="recurrenceEndDate"
                  value={formData.recurrenceEndDate}
                  onChange={handleInputChange}
                />
              </div>
            )}
          </div>

          <div className="form-section">
            <h3>Event Banner</h3>
            {bannerPreview && (
              <img
                src={bannerPreview}
                alt="Selected event banner preview"
                className="banner-preview-image"
              />
            )}
            <ImageUploadComponent
              onFileSelect={handleBannerUpload}
              maxSize={5}
              imageType="banner"
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              {loading ? 'Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventCreationModal;
