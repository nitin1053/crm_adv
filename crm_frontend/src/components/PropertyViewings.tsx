import React, { FormEvent, useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, Clock, MessageSquare, Save, Star, User } from 'lucide-react';
import { customerService } from '../services/api';
import { propertyService } from '../services/propertyService';
import { CustomerResponse, PropertyViewingResponse, ViewingStatus } from '../types';

interface PropertyViewingsProps {
  propertyId: number;
}

const statusOptions = Object.values(ViewingStatus);

const formatStatus = (status: ViewingStatus) =>
  status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDateTime = (dateTime: string) =>
  new Date(dateTime).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const localDateTimeValue = (date: Date) => {
  const pad = (value: number) => value.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
};

interface ViewingCardProps {
  viewing: PropertyViewingResponse;
  saving: boolean;
  onSave: (viewing: PropertyViewingResponse, status: ViewingStatus, feedback: string, rating?: number) => void;
}

const ViewingCard: React.FC<ViewingCardProps> = ({ viewing, saving, onSave }) => {
  const [status, setStatus] = useState(viewing.status);
  const [feedback, setFeedback] = useState(viewing.feedback || '');
  const [rating, setRating] = useState(viewing.rating?.toString() || '');

  return (
    <article style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="d-flex align-items-center gap-2" style={{ fontWeight: 700, color: '#111827' }}>
            <User size={17} /> {viewing.customerName}
          </div>
          <a href={`mailto:${viewing.customerEmail}`} style={{ color: '#4b5563', fontSize: 14 }}>
            {viewing.customerEmail}
          </a>
        </div>
        <div style={{ color: '#374151', fontSize: 14 }}>
          <div className="d-flex align-items-center gap-2">
            <Calendar size={16} /> {formatDateTime(viewing.scheduledAt)}
          </div>
          <div style={{ marginTop: 4 }}>
            <span style={{
              display: 'inline-block',
              borderRadius: 999,
              padding: '3px 9px',
              background: viewing.status === ViewingStatus.CANCELLED ? '#fee2e2' : '#eff6ff',
              color: viewing.status === ViewingStatus.CANCELLED ? '#991b1b' : '#1d4ed8',
              fontSize: 12,
              fontWeight: 700,
            }}>
              {formatStatus(viewing.status)}
            </span>
          </div>
        </div>
      </div>

      {viewing.notes && (
        <p style={{ margin: '12px 0', color: '#4b5563', whiteSpace: 'pre-wrap' }}>
          <strong>Appointment notes:</strong> {viewing.notes}
        </p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
        <div>
          <label className="form-label" htmlFor={`viewing-status-${viewing.id}`}>Status</label>
          <select
            id={`viewing-status-${viewing.id}`}
            className="form-input"
            value={status}
            onChange={(event) => setStatus(event.target.value as ViewingStatus)}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>{formatStatus(option)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor={`viewing-rating-${viewing.id}`}>
            <span className="d-flex align-items-center gap-2"><Star size={15} /> Customer rating</span>
          </label>
          <select
            id={`viewing-rating-${viewing.id}`}
            className="form-input"
            value={rating}
            onChange={(event) => setRating(event.target.value)}
          >
            <option value="">Not rated</option>
            {[5, 4, 3, 2, 1].map((score) => (
              <option key={score} value={score}>{score} / 5</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label className="form-label" htmlFor={`viewing-feedback-${viewing.id}`}>
          <span className="d-flex align-items-center gap-2"><MessageSquare size={15} /> Follow-up / feedback</span>
        </label>
        <textarea
          id={`viewing-feedback-${viewing.id}`}
          className="form-input"
          rows={2}
          maxLength={2000}
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          placeholder="Capture customer feedback or the next follow-up step"
        />
      </div>

      <button
        type="button"
        className="btn btn-primary d-flex align-items-center gap-2"
        style={{ marginTop: 12 }}
        disabled={saving}
        onClick={() => onSave(viewing, status, feedback, rating ? Number(rating) : undefined)}
      >
        <Save size={16} /> {saving ? 'Saving…' : 'Save updates'}
      </button>
    </article>
  );
};

const PropertyViewings: React.FC<PropertyViewingsProps> = ({ propertyId }) => {
  const [viewings, setViewings] = useState<PropertyViewingResponse[]>([]);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const [viewingResults, customerResults] = await Promise.all([
          propertyService.getViewings(propertyId),
          customerService.getAllCustomers(),
        ]);
        if (active) {
          setViewings(viewingResults);
          setCustomers(customerResults);
        }
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [propertyId]);

  const handleSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!customerId || !scheduledAt) {
      setError('Choose a customer and a date and time for the viewing.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setNotice('');
      const created = await propertyService.scheduleViewing({
        propertyId,
        customerId: Number(customerId),
        scheduledAt,
        notes: notes.trim() || undefined,
      });
      setViewings((current) => [...current, created].sort(
        (first, second) => first.scheduledAt.localeCompare(second.scheduledAt)
      ));
      setCustomerId('');
      setScheduledAt('');
      setNotes('');
      setNotice('Viewing scheduled successfully.');
    } catch (scheduleError) {
      setError(getErrorMessage(scheduleError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (
    viewing: PropertyViewingResponse,
    status: ViewingStatus,
    feedback: string,
    rating?: number
  ) => {
    try {
      setSavingId(viewing.id);
      setError('');
      setNotice('');
      const updated = await propertyService.updateViewing(viewing.id, {
        status,
        feedback: feedback.trim() || null,
        rating: rating ?? null,
      });
      setViewings((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice('Viewing details updated.');
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="card">
      <div className="d-flex align-items-center gap-2" style={{ marginBottom: 4 }}>
        <Calendar size={20} color="#2563eb" />
        <h2 style={{ margin: 0 }}>Property viewings</h2>
      </div>
      <p style={{ color: '#6b7280', marginTop: 4 }}>
        Schedule appointments with customers, then track outcomes and follow-up.
      </p>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      <form onSubmit={handleSchedule} style={{ background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: 10, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Schedule a viewing</h3>
        {customers.length === 0 && !loading ? (
          <p style={{ color: '#6b7280', marginBottom: 0 }}>Add a customer before scheduling a viewing.</p>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <label className="form-label" htmlFor="viewing-customer">Customer</label>
                <select
                  id="viewing-customer"
                  className="form-input"
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                  required
                  disabled={loading || submitting}
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.firstName} {customer.lastName} ({customer.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="viewing-scheduled-at">Date and time</label>
                <input
                  id="viewing-scheduled-at"
                  className="form-input"
                  type="datetime-local"
                  min={localDateTimeValue(new Date())}
                  value={scheduledAt}
                  onChange={(event) => setScheduledAt(event.target.value)}
                  required
                  disabled={loading || submitting}
                />
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <label className="form-label" htmlFor="viewing-notes">Appointment notes</label>
              <textarea
                id="viewing-notes"
                className="form-input"
                rows={2}
                maxLength={2000}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add access instructions, customer preferences, or preparation notes"
                disabled={submitting}
              />
            </div>
            <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" style={{ marginTop: 12 }} disabled={loading || submitting}>
              <Clock size={16} /> {submitting ? 'Scheduling…' : 'Schedule viewing'}
            </button>
          </>
        )}
      </form>

      <div style={{ marginTop: 24 }}>
        <h3>Scheduled appointments <span style={{ color: '#6b7280', fontWeight: 400 }}>({viewings.length})</span></h3>
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : viewings.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No viewings scheduled for this property yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {viewings.map((viewing) => (
              <ViewingCard
                key={viewing.id}
                viewing={viewing}
                saving={savingId === viewing.id}
                onSave={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default PropertyViewings;
