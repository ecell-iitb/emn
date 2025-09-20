import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-meeting-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white border border-gray-200 sharp p-6 mb-8">
      <h2 class="text-2xl font-bold mb-6">Meeting Overview</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Total Meetings -->
        <div class="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-blue-100 text-sm">Total Meetings</p>
              <p class="text-2xl font-bold">{{ stats.total_meetings || 0 }}</p>
            </div>
            <svg class="w-8 h-8 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
          </div>
        </div>

        <!-- Upcoming Meetings -->
        <div class="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-green-100 text-sm">Upcoming</p>
              <p class="text-2xl font-bold">{{ stats.upcoming_meetings || 0 }}</p>
            </div>
            <svg class="w-8 h-8 text-green-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>

        <!-- Completed Meetings -->
        <div class="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-purple-100 text-sm">Completed</p>
              <p class="text-2xl font-bold">{{ stats.completed_meetings || 0 }}</p>
            </div>
            <svg class="w-8 h-8 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>

        <!-- Reschedule Requests -->
        <div class="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-4 rounded-lg">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-yellow-100 text-sm">Reschedule Requests</p>
              <p class="text-2xl font-bold">{{ rescheduleRequests || 0 }}</p>
            </div>
            <svg class="w-8 h-8 text-yellow-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div *ngIf="recentMeetings.length > 0" class="mt-8">
        <h3 class="text-lg font-semibold mb-4">Recent Activity</h3>
        <div class="space-y-3">
          <div *ngFor="let meeting of getSortedRecentMeetings().slice(0, 3)" 
               class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center">
              <div class="w-3 h-3 rounded-full mr-3" 
                   [class]="getStatusColor(meeting.status)"></div>
              <div>
                <p class="font-medium">{{ getActivityActor(meeting) }}</p>
                <p class="text-sm text-gray-500">Meeting #{{ meeting.id }}</p>
                <p class="text-sm text-gray-600">{{ getActivityTime(meeting) | date:'MMM d, h:mm a' }}</p>
              </div>
            </div>
            <span class="px-2 py-1 text-xs font-medium rounded-full" 
                  [class]="getStatusClass(meeting.status)">
              {{ getStatusDisplay(meeting.status) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class MeetingStatsComponent implements OnInit {
  stats: any = {};
  recentMeetings: any[] = [];
  rescheduleRequests = 0;
  isStartup = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.checkUserType();
    this.loadMeetingStats();
  }

  checkUserType() {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.isStartup = profile.user_type === 'startup';
      }
    });
  }

  loadMeetingStats() {
    this.apiService.get('/meetings/all/').subscribe({
      next: (data: any) => {
        this.stats = data;
        this.recentMeetings = data.meetings || [];
        this.rescheduleRequests = data.meetings?.filter((m: any) => 
          m.status === 'reschedule_requested'
        ).length || 0;
      },
      error: (error: any) => {
        console.error('Failed to load meeting stats:', error);
      }
    });
  }

  getUserName(user: any): string {
    if (!user) {
      return this.isStartup ? 'Mentor' : 'You (Mentor)';
    }
    if (user.user_type === 'mentor') {
      return user.full_name || 'Mentor';
    } else {
      return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Startup';
    }
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'scheduled': 'bg-green-500',
      'cancelled': 'bg-red-500',
      'completed': 'bg-gray-500',
      'reschedule_requested': 'bg-yellow-500'
    };
    return colors[status] || 'bg-gray-500';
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

  getActivityActor(meeting: any): string {
    // For reschedule requests, show who requested it (always startup)
    if (meeting.status === 'reschedule_requested') {
      if (this.isStartup) {
        return 'You requested reschedule';
      } else {
        const startupName = this.getStartupName(meeting);
        return startupName + ' requested reschedule';
      }
    }
    
    // For cancelled meetings, show who cancelled (always mentor)
    if (meeting.status === 'cancelled') {
      if (this.isStartup) {
        const mentorName = this.getMentorName(meeting);
        return mentorName + ' cancelled';
      } else {
        return 'You cancelled';
      }
    }
    
    // For scheduled meetings, show who scheduled (always mentor)
    if (meeting.status === 'scheduled') {
      if (this.isStartup) {
        const mentorName = this.getMentorName(meeting);
        return mentorName + ' scheduled';
      } else {
        return 'You scheduled';
      }
    }
    
    return 'Meeting activity';
  }

  getActivityTime(meeting: any): string {
    // Show reschedule request time if it exists, otherwise meeting creation time
    if (meeting.reschedule_request && meeting.reschedule_request.created_at) {
      return meeting.reschedule_request.created_at;
    }
    return meeting.created_at;
  }

  getSortedRecentMeetings(): any[] {
    return [...this.recentMeetings].sort((a, b) => {
      const timeA = new Date(this.getActivityTime(a)).getTime();
      const timeB = new Date(this.getActivityTime(b)).getTime();
      return timeB - timeA; // Latest first
    });
  }

  getStartupName(meeting: any): string {
    if (meeting.startup_info) {
      return `${meeting.startup_info.first_name} ${meeting.startup_info.last_name}`.trim();
    }
    if (meeting.other_user && meeting.other_user.user_type === 'startup') {
      return this.getUserName(meeting.other_user);
    }
    return 'Startup';
  }

  getMentorName(meeting: any): string {
    if (meeting.mentor_info) {
      return meeting.mentor_info.full_name;
    }
    if (meeting.other_user && meeting.other_user.user_type === 'mentor') {
      return this.getUserName(meeting.other_user);
    }
    return 'Mentor';
  }
}