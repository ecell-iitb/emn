import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { MeetingStatsComponent } from '../../components/meeting-stats.component';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-scheduled-meetings',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, FooterComponent, MeetingStatsComponent],
  template: `
    <app-navbar [forceDarkBg]="true"></app-navbar>
    
    <section class="relative bg-white text-black min-h-screen pt-20">
      <div class="container mx-auto px-4 py-8">
        <div class="max-w-6xl mx-auto">
          <h1 class="text-4xl font-bold mb-8">SCHEDULED MEETINGS</h1>
          
          <!-- Meeting Statistics -->
          <app-meeting-stats></app-meeting-stats>
          
          <!-- Sort Controls -->
          <div *ngIf="meetings.length > 0" class="mb-6 flex justify-end">
            <div class="flex bg-gray-100 rounded-lg p-1">
              <button 
                (click)="setSortBy('upcoming')"
                [class]="sortBy === 'upcoming' ? 'bg-black text-white' : 'text-gray-600 hover:text-black'"
                class="px-4 py-2 rounded-md font-medium transition-colors">
                Upcoming First
              </button>
              <button 
                (click)="setSortBy('booked')"
                [class]="sortBy === 'booked' ? 'bg-black text-white' : 'text-gray-600 hover:text-black'"
                class="px-4 py-2 rounded-md font-medium transition-colors">
                Last Booked
              </button>
            </div>
          </div>
          
          <div *ngIf="meetings.length === 0 && !isLoading" class="bg-white border border-black sharp p-8 text-center">
            <p class="text-gray-500 text-lg">No scheduled meetings</p>
            <p class="text-gray-400">Book a meeting to see it here!</p>
          </div>
          
          <!-- Full Screen Loader -->
          <div *ngIf="isLoading" class="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
            <div class="text-center">
              <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-black mx-auto mb-4"></div>
              <p class="text-lg font-medium">Loading meetings...</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div *ngFor="let meeting of meetings" 
                 class="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden ">
              
              <!-- Card Header -->
              <div class="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-3 border-b border-gray-200">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <img [src]="getImageUrl(meeting.other_user)" 
                         [alt]="getUserName(meeting.other_user)"
                         class="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm">
                    <div>
                      <h3 class="text-lg font-bold text-gray-900">{{ getParticipantName(meeting) }}</h3>
                      <p class="text-sm text-gray-600 font-medium">Meeting #{{ meeting.id }}</p>
                    </div>
                  </div>
                  <span [class]="getStatusClass(meeting.status)" class="px-3 py-1 rounded-full text-xs font-semibold shadow-sm">
                    {{ getStatusDisplay(meeting.status) }}
                  </span>
                </div>
              </div>
              
              <!-- Card Body -->
              <div class="p-4">
                <div class="grid grid-cols-1 gap-4 mb-4">
                  <div class="bg-gray-50 rounded-lg p-3">
                    <div class="flex items-center mb-1">
                      <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                      </svg>
                      <p class="text-xs font-semibold text-gray-700">Date & Time</p>
                    </div>
                    <p class="text-sm font-semibold text-gray-900">{{ meeting.start_time | date:'MMM d, yyyy' }}</p>
                    <p class="text-xs text-gray-600">{{ meeting.start_time | date:'h:mm a' }} - {{ meeting.end_time | date:'h:mm a' }}</p>
                  </div>
                </div>
                  
                <div *ngIf="meeting.google_meet_link && meeting.status === 'scheduled'" class="mb-4">
                  <a [href]="meeting.google_meet_link" target="_blank" 
                     class="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium transition-colors text-sm">
                    <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z"></path>
                    </svg>
                    Join Meet
                  </a>
                </div>
                  
                <div *ngIf="meeting.reschedule_request" class="mb-4 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
                  <div class="flex items-start">
                    <svg class="w-4 h-4 text-yellow-500 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    </svg>
                    <div>
                      <p class="text-xs font-semibold text-yellow-800">Reschedule Pending</p>
                      <p class="text-xs text-yellow-600 mt-1">
                        <strong>New Time:</strong> {{ meeting.reschedule_request.requested_date | date:'MMM d, h:mm a' }}
                      </p>
                    </div>
                  </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="flex flex-wrap gap-2 justify-end">
                  <!-- Startup Actions -->
                  <div *ngIf="isStartup" class="flex gap-2">
                    <button *ngIf="canRequestReschedule(meeting)" 
                            (click)="requestReschedule(meeting)"
                            class="bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-yellow-700 transition-colors flex items-center text-sm">
                      <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      REQUEST RESCHEDULE
                    </button>
                    <div *ngIf="meeting.reschedule_request" class="text-xs text-gray-500 flex items-center">
                      Request sent
                    </div>
                  </div>
                  
                  <!-- Mentor Actions -->
                  <div *ngIf="!isStartup" class="flex gap-2">
                    <button *ngIf="canReschedule(meeting)" 
                            (click)="rescheduleMeeting(meeting)"
                            class="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center text-sm">
                      <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      RESCHEDULE
                    </button>
                    <button *ngIf="canCancel(meeting)" 
                            (click)="cancelMeeting(meeting)"
                            class="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center text-sm">
                      <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                      CANCEL
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <app-footer></app-footer>
  `
})
export class ScheduledMeetingsComponent implements OnInit {
  meetings: any[] = [];
  isLoading = false;
  isStartup = false;
  sortBy: 'upcoming' | 'booked' = 'upcoming';

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private bookingService: BookingService,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkUserType();
    this.loadMeetings();
  }

  checkUserType() {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.isStartup = profile.user_type === 'startup';
      }
    });
  }

  loadMeetings() {
    this.isLoading = true;
    this.apiService.get('/meetings/').subscribe({
      next: (data: any) => {
        this.meetings = data.meetings || [];
        this.sortMeetings();
        this.isLoading = false;
      },
      error: (error: any) => {
        this.isLoading = false;
        Swal.fire('Error!', 'Failed to load meetings.', 'error');
      }
    });
  }

  setSortBy(sortType: 'upcoming' | 'booked') {
    this.sortBy = sortType;
    this.sortMeetings();
  }

  sortMeetings() {
    this.meetings.sort((a, b) => {
      if (this.sortBy === 'upcoming') {
        return new Date(a.start_time).getTime() - new Date(b.start_time).getTime();
      } else {
        return b.id - a.id; // Higher ID = more recently booked
      }
    });
  }

  getUserName(user: any): string {
    if (!user) return 'Meeting Participant';
    if (user.user_type === 'mentor') {
      return user.full_name || 'Mentor';
    } else {
      return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Startup';
    }
  }

  getUserRole(user: any): string {
    if (!user) return 'Participant';
    if (user.user_type === 'mentor') {
      return user.organization_name || 'Mentor';
    } else {
      return user.startup_name || 'Startup';
    }
  }

  getImageUrl(user: any): string {
    if (user?.profile_image) {
      if (user.profile_image.startsWith('http')) {
        return user.profile_image;
      }
      return `http://localhost:8000${user.profile_image}`;
    }
    return '/assets/filler.png';
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'scheduled': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
      'completed': 'bg-gray-100 text-gray-800',
      'reschedule_requested': 'bg-yellow-100 text-yellow-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  getStatusDisplay(status: string): string {
    const displays: { [key: string]: string } = {
      'scheduled': 'Scheduled',
      'cancelled': 'Cancelled',
      'completed': 'Completed',
      'reschedule_requested': 'Reschedule Requested'
    };
    return displays[status] || status;
  }

  canRequestReschedule(meeting: any): boolean {
    return meeting.status === 'scheduled' && !meeting.reschedule_request && this.isStartup;
  }

  canReschedule(meeting: any): boolean {
    return (meeting.status === 'scheduled' || meeting.status === 'reschedule_requested') && !this.isStartup;
  }

  canCancel(meeting: any): boolean {
    return (meeting.status === 'scheduled' || meeting.status === 'reschedule_requested') && !this.isStartup;
  }

  requestReschedule(meeting: any) {
    Swal.fire({
      title: 'Request Reschedule',
      html: `
        <div class="text-left">
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">Preferred Date</label>
            <input type="date" id="reschedule-date" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">Preferred Time</label>
            <input type="time" id="reschedule-time" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">Reason for Reschedule</label>
            <textarea id="reschedule-reason" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Please explain why you need to reschedule"></textarea>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Send Request',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#000000',
      preConfirm: () => {
        const date = (document.getElementById('reschedule-date') as HTMLInputElement).value;
        const time = (document.getElementById('reschedule-time') as HTMLInputElement).value;
        const reason = (document.getElementById('reschedule-reason') as HTMLTextAreaElement).value;
        
        if (!date || !time || !reason) {
          Swal.showValidationMessage('Please fill in all fields');
          return false;
        }
        
        return { date, time, reason };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const requestData = {
          meeting_id: meeting.id,
          requested_date: `${result.value.date}T${result.value.time}:00+05:30`,
          reason: result.value.reason
        };
        
        this.apiService.post('/meetings/request-reschedule/', requestData).subscribe({
          next: () => {
            Swal.fire('Success!', 'Reschedule request sent to mentor.', 'success');
            this.loadMeetings();
          },
          error: () => {
            Swal.fire('Error!', 'Failed to send reschedule request.', 'error');
          }
        });
      }
    });
  }

  rescheduleMeeting(meeting: any) {
    Swal.fire({
      title: 'Reschedule Meeting',
      html: `
        <div class="text-left">
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">New Date</label>
            <input type="date" id="reschedule-date" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">New Time</label>
            <input type="time" id="reschedule-time" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Reschedule',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#000000',
      preConfirm: () => {
        const date = (document.getElementById('reschedule-date') as HTMLInputElement).value;
        const time = (document.getElementById('reschedule-time') as HTMLInputElement).value;
        
        if (!date || !time) {
          Swal.showValidationMessage('Please fill in all fields');
          return false;
        }
        
        return { date, time };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        const rescheduleData = {
          meeting_id: meeting.id,
          start_time: `${result.value.date}T${result.value.time}:00+05:30`,
          end_time: `${result.value.date}T${this.addMinutes(result.value.time, 30)}:00+05:30`
        };
        
        this.apiService.post('/meetings/reschedule/', rescheduleData).subscribe({
          next: () => {
            Swal.fire('Success!', 'Meeting rescheduled successfully.', 'success');
            this.loadMeetings();
          },
          error: () => {
            Swal.fire('Error!', 'Failed to reschedule meeting.', 'error');
          }
        });
      }
    });
  }

  addMinutes(time: string, minutes: number): string {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMins = totalMinutes % 60;
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }

  getParticipantName(meeting: any): string {
    if (meeting.other_user) {
      return this.getUserName(meeting.other_user);
    }
    
    // For mentors viewing meetings, show startup name
    if (!this.isStartup && meeting.startup_info) {
      return `${meeting.startup_info.first_name} ${meeting.startup_info.last_name}`.trim();
    }
    
    // For startups viewing meetings, show mentor name
    if (this.isStartup && meeting.mentor_info) {
      return meeting.mentor_info.full_name;
    }
    
    return 'Meeting Participant';
  }

  cancelMeeting(meeting: any) {
    Swal.fire({
      title: 'Cancel Meeting?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'No, Keep',
      confirmButtonColor: '#dc2626'
    }).then((result) => {
      if (result.isConfirmed) {
        this.apiService.post(`/meetings/${meeting.id}/cancel/`, {}).subscribe({
          next: () => {
            Swal.fire('Cancelled!', 'Meeting has been cancelled.', 'success');
            this.loadMeetings();
          },
          error: () => {
            Swal.fire('Error!', 'Failed to cancel meeting.', 'error');
          }
        });
      }
    });
  }
}