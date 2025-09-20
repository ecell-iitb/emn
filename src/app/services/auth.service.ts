import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface User {
  id: string;
  email: string;
  name?: string;
  user_type?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private baseUrl = environment.BASE_URL;
  private tokenKey = 'auth_token';

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage() {
    const token = localStorage.getItem(this.tokenKey);
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        // Check if token is old Mentor token, if so, clear it
        if (payload.model && payload.model === 'Mentor') {
          this.logout();
          return;
        }
        
        // Get user type from stored user data or default based on token
        const storedUser = localStorage.getItem('current_user');
        let userType = 'mentor'; // default
        
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          userType = userData.user_type || 'mentor';
        }
        
        this.currentUserSubject.next({ 
          id: payload.user_id, 
          email: payload.email || 'user@example.com',
          user_type: userType
        });
      } catch (error) {
        this.logout();
      }
    }
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/mentor-login/`, { email, password })
      .pipe(
        tap(response => {
          if (response && response.access) {
            localStorage.setItem(this.tokenKey, response.access);
            const user = { 
              ...response.user, 
              user_type: 'mentor',
              email: response.user.email || email,
              name: response.user.full_name || response.user.name || 'Mentor'
            };
            localStorage.setItem('current_user', JSON.stringify(user));
            localStorage.setItem('user_type', 'mentor');
            localStorage.setItem('user_email', user.email);
            localStorage.setItem('user_name', user.name);
            this.currentUserSubject.next(user);
          }
        }),
        catchError(error => {
          console.error('Login error', error);
          return throwError(error);
        })
      );
  }

  registerMentor(userData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/mentor-registration/`, userData)
      .pipe(
        catchError(error => {
          console.error('Registration error', error);
          return of({ error: error.error?.message || 'Registration failed' });
        })
      );
  }

  verifyEmail(email: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/email-verification/`, { email })
      .pipe(
        catchError(error => {
          console.error('Email verification error', error);
          // Return the backend error message if available, otherwise a default message
          return of({ error: error.error?.error || error.error?.message || 'Email verification failed' });
        })
      );
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/otp-verification/`, { email, otp })
      .pipe(
        catchError(error => {
          console.error('OTP verification error', error);
          return of({ error: error.error?.message || 'OTP verification failed' });
        })
      );
  }

  getAMentor(email: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/get-mentor-email/`, { email })
      .pipe(
        catchError(error => {
          console.error('Get a mentor error', error);
          return of({ error: error.error?.message || 'Request failed' });
        })
      );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/forgot-password/`, { email })
      .pipe(
        catchError(error => {
          console.error('Forgot password error', error);
          return of({ error: error.error?.message || 'Request failed' });
        })
      );
  }

  resetPassword(email: string, token: string, new_password: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/reset-password/`, { email, token, new_password })
      .pipe(
        catchError(error => {
          console.error('Reset password error', error);
          return of({ error: error.error?.message || 'Reset failed' });
        })
      );
  }

  checkEmail(email: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/check-email/`, { email })
      .pipe(
        catchError(error => {
          console.error('Check email error', error);
          return throwError(error);
        })
      );
  }

  setPassword(email: string, token: string, new_password: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/set-password/`, { email, token, new_password })
      .pipe(
        catchError(error => {
          console.error('Set password error', error);
          return of({ error: error.error?.message || 'Set password failed' });
        })
      );
  }

  startupLogin(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/startup-login/`, { email, password })
      .pipe(
        tap(response => {
          if (response && response.access) {
            localStorage.setItem(this.tokenKey, response.access);
            const user = { 
              ...response.user, 
              user_type: 'startup',
              email: response.user.email || email,
              name: `${response.user.first_name || ''} ${response.user.last_name || ''}`.trim() || 'Startup User'
            };
            localStorage.setItem('current_user', JSON.stringify(user));
            localStorage.setItem('user_type', 'startup');
            localStorage.setItem('user_email', user.email);
            localStorage.setItem('user_name', user.name);
            this.currentUserSubject.next(user);
          }
        }),
        catchError(error => {
          console.error('Startup login error', error);
          return throwError(error);
        })
      );
  }

  getProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/profile/`)
      .pipe(
        catchError(error => {
          console.error('Get profile error', error);
          return of({ error: error.error?.message || 'Failed to load profile' });
        })
      );
  }

  updateProfile(profileData: any): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/profile/`, profileData)
      .pipe(
        catchError(error => {
          console.error('Update profile error', error);
          return of({ error: error.error?.message || 'Failed to update profile' });
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('current_user');
    localStorage.removeItem('user_type');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_name');
    // Clear any old cookies
    document.cookie = 'emn_mentor_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'emn_emnuser_auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    this.currentUserSubject.next(null);
  }
}