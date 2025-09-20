import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = environment.BASE_URL;

  constructor(private http: HttpClient) {}

  getMentorDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/mentor-dashboard/`);
  }

  getStartupDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/startup-dashboard/`);
  }

  sendConnectionRequest(receiverId: number, message: string = ''): Observable<any> {
    return this.http.post(`${this.apiUrl}/send-connection-request/`, {
      receiver_id: receiverId,
      message: message
    });
  }

  respondToConnectionRequest(requestId: number, action: 'accept' | 'decline'): Observable<any> {
    return this.http.post(`${this.apiUrl}/respond-connection-request/${requestId}/`, {
      action: action
    });
  }
}