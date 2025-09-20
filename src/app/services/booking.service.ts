import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private baseUrl = environment.BASE_URL;

  constructor(private http: HttpClient) {}

  // Weekly availability management
  getWeeklyAvailability(): Observable<any> {
    return this.http.get(`${this.baseUrl}/weekly-availability/`);
  }

  saveWeeklyAvailability(availabilityData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/weekly-availability/`, availabilityData);
  }

  // Availability management
  createSlot(slotData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/create-availability-slot/`, slotData);
  }

  getAvailableSlots(startupId?: string): Observable<any> {
    const url = startupId ? `${this.baseUrl}/weekly-availability/?startup_id=${startupId}` : `${this.baseUrl}/weekly-availability/`;
    return this.http.get(url);
  }

  // Booking management
  bookSlot(bookingData: any): Observable<any> {
    console.log('Booking data being sent:', bookingData);
    return this.http.post(`${this.baseUrl}/book-slot/`, bookingData);
  }

  getMyBookings(): Observable<any> {
    return this.http.get(`${this.baseUrl}/my-bookings/`);
  }

  // Google Calendar integration
  connectGoogleCalendar(): Observable<any> {
    return this.http.get(`${this.baseUrl}/google-calendar-auth/`);
  }

  checkGoogleCalendarStatus(): Observable<any> {
    return this.http.get(`${this.baseUrl}/google-calendar-status/`);
  }

  disconnectGoogleCalendar(): Observable<any> {
    return this.http.delete(`${this.baseUrl}/google-calendar-disconnect/`);
  }

  trackMeetClick(bookingId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/track-meet-click/${bookingId}/`, {});
  }

  getStartups(): Observable<any> {
    return this.http.get(`${this.baseUrl}/startups/`);
  }
}