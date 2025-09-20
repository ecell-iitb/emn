import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface SiteSettings {
  mentor_registration_enabled: boolean;
}

interface CachedSettings {
  data: SiteSettings;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class SiteSettingsService {
  private baseUrl = environment.BASE_URL;
  private settingsSubject = new BehaviorSubject<SiteSettings>({ mentor_registration_enabled: true });
  private cacheKey = 'site_settings_cache';
  private cacheExpiry = 30 * 60 * 1000; // 30 minutes
  
  constructor(private http: HttpClient) {
    this.loadSettings();
  }

  loadSettings(): void {
    const cached = this.getCachedSettings();
    if (cached) {
      this.settingsSubject.next(cached);
      return;
    }

    this.http.get<SiteSettings>(`${this.baseUrl}/site-settings/`).subscribe({
      next: (settings) => {
        this.setCachedSettings(settings);
        this.settingsSubject.next(settings);
      },
      error: () => this.settingsSubject.next({ mentor_registration_enabled: true })
    });
  }

  private getCachedSettings(): SiteSettings | null {
    const cached = localStorage.getItem(this.cacheKey);
    if (!cached) return null;

    try {
      const parsedCache: CachedSettings = JSON.parse(cached);
      const now = Date.now();
      
      if (now - parsedCache.timestamp < this.cacheExpiry) {
        return parsedCache.data;
      }
      
      localStorage.removeItem(this.cacheKey);
      return null;
    } catch {
      localStorage.removeItem(this.cacheKey);
      return null;
    }
  }

  private setCachedSettings(settings: SiteSettings): void {
    const cacheData: CachedSettings = {
      data: settings,
      timestamp: Date.now()
    };
    localStorage.setItem(this.cacheKey, JSON.stringify(cacheData));
  }

  get settings$(): Observable<SiteSettings> {
    return this.settingsSubject.asObservable();
  }

  get isMentorRegistrationEnabled(): boolean {
    return this.settingsSubject.value.mentor_registration_enabled;
  }

  refreshSettings(): void {
    localStorage.removeItem(this.cacheKey);
    this.loadSettings();
  }
}