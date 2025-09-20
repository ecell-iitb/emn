import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-meetings',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar [forceDarkBg]="true"></app-navbar>
    
    <section class="relative bg-white text-black min-h-screen pt-20">
      <div class="container mx-auto px-4 py-8">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-4xl font-bold mb-8">ALL MEETINGS - ADMIN VIEW</h1>
          
          <!-- Statistics -->
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <div class="bg-blue-100 p-4 rounded-lg text-center">
              <h3 class="text-2xl font-bold text-blue-800">{{ totalMeetings }}</h3>
              <p class="text-blue-600">Total Meetings</p>
            </div>
            <div class="bg-green-100 p-4 rounded-lg text-center">
              <h3 class="text-2xl font-bold text-green-800">{{ scheduledMeetings }}</h3>
              <p class="text-green-600">Scheduled</p>
            </div>
            <div class="bg-yellow-100 p-4 rounded-lg text-center">
              <h3 class="text-2xl font-bold text-yellow-800">{{ rescheduleMeetings }}</h3>
              <p class="text-yellow-600">Reschedule Requests</p>
            </div>
            <div class="bg-red-100 p-4 rounded-lg text-center">
              <h3 class="text-2xl font-bold text-red-800">{{ cancelledMeetings }}</h3>
              <p class="text-red-600">Cancelled</p>
            </div>
            <div class="bg-gray-100 p-4 rounded-lg text-center">
              <h3 class="text-2xl font-bold text-gray-800">{{ completedMeetings }}</h3>
              <p class="text-gray-600">Completed</p>
            </div>
          </div>
          
          <!-- Meetings Table -->
          <div class="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Meeting ID
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Participants
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr *ngFor="let meeting of meetings" class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">#{{ meeting.id }}</div>
                      <div class="text-sm text-gray-500">{{ meeting.created_at | date:'MMM d, yyyy' }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ getUserName(meeting.other_user) }}</div>
                      <div class="text-sm text-gray-500">{{ getUserRole(meeting.other_user) }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ meeting.start_time | date:'MMM d, yyyy' }}</div>
                      <div class="text-sm text-gray-500">{{ meeting.start_time | date:'h:mm a' }} - {{ meeting.end_time | date:'h:mm a' }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                            [class]="getStatusClass(meeting.status)">
                        {{ getStatusDisplay(meeting.status) }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <a *ngIf="meeting.google_meet_link" 
                         [href]="meeting.google_meet_link" 
                         target="_blank"
                         class="text-blue-600 hover:text-blue-900">
                        Join
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div *ngIf="meetings.length === 0" class="text-center py-8">
            <p class="text-gray-500">No meetings found.</p>
          </div>
        </div>
      </div>
    </section>

    <app-footer></app-footer>
  `
})
export class AdminMeetingsComponent implements OnInit {
  meetings: any[] = [];
  
  // Statistics
  totalMeetings = 0;
  scheduledMeetings = 0;
  rescheduleMeetings = 0;
  cancelledMeetings = 0;
  completedMeetings = 0;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadMeetings();
  }

  loadMeetings() {
    this.apiService.get('/meetings/all/').subscribe({
      next: (data: any) => {
        this.meetings = data.meetings || [];
        this.calculateStatistics();
      },
      error: (error: any) => {
        console.error('Failed to load meetings:', error);
      }
    });
  }

  calculateStatistics() {
    this.totalMeetings = this.meetings.length;
    this.scheduledMeetings = this.meetings.filter(m => m.status === 'scheduled').length;
    this.rescheduleMeetings = this.meetings.filter(m => m.status === 'reschedule_requested').length;
    this.cancelledMeetings = this.meetings.filter(m => m.status === 'cancelled').length;
    this.completedMeetings = this.meetings.filter(m => m.status === 'completed').length;
  }

  getUserName(user: any): string {
    if (!user) return 'Unknown';
    if (user.user_type === 'mentor') {
      return user.full_name || 'Mentor';
    } else {
      return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Startup';
    }
  }

  getUserRole(user: any): string {
    if (!user) return '';
    if (user.user_type === 'mentor') {
      return user.organization_name || 'Mentor';
    } else {
      return user.startup_name || 'Startup';
    }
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
}