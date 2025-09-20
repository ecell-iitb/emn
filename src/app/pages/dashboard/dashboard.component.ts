import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { MentorCardComponent } from '../../components/mentor-card.component';
import { StartupDashboardCardComponent } from '../../components/startup-dashboard-card.component';
import { ConnectionRequestCardComponent } from '../../components/connection-request-card.component';
import { AuthService } from '../../services/auth.service';
import { DashboardService } from '../../services/dashboard.service';
import { BookingService } from '../../services/booking.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NavbarComponent, FooterComponent, ConnectionRequestCardComponent],
  template: `
    <app-navbar [forceDarkBg]="true"></app-navbar>
    
    <section class="relative bg-white text-black min-h-screen pt-20">
      <div class="container mx-auto px-4 py-8">
        
        <!-- Mentor Dashboard -->
        <div *ngIf="userType === 'mentor'" class="max-w-6xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <div>
              <h1 class="text-4xl font-bold">MENTOR DASHBOARD</h1>
              <div *ngIf="userSectors.length > 0" class="flex flex-wrap gap-2 mt-2">
                <span class="text-sm text-gray-600">Your Sectors:</span>
                <span *ngFor="let sector of getSectorDisplayNames(userSectors)" 
                      class="inline-block bg-gray-200 rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                  {{ sector }}
                </span>
              </div>
            </div>
            <div class="flex gap-3">
              <a routerLink="/connections" class="bg-white border-2 border-black text-black px-4 py-2 rounded-lg font-semibold hover:bg-black hover:text-white transition-colors cursor-pointer">
                CONNECTIONS
              </a>
              <a routerLink="/scheduled-meetings" class="bg-white border-2 border-black text-black px-4 py-2 rounded-lg font-semibold hover:bg-black hover:text-white transition-colors cursor-pointer">
                MEETINGS
              </a>
              <a routerLink="/profile" class="bg-black text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center gap-2 cursor-pointer">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                </svg>
                PROFILE
              </a>
            </div>
          </div>
          
          <!-- Google Calendar Status -->
          <div class="bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-8">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-xl font-bold mb-2">
                  Google Calendar Integration
                  <span *ngIf="isGoogleCalendarConnected" class="ml-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    Connected
                  </span>
                  <span *ngIf="!isGoogleCalendarConnected" class="ml-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-red-100 text-red-800">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                    Not Connected
                  </span>
                </h2>
                <p class="text-gray-600" [innerHTML]="isGoogleCalendarConnected ? 'Your Google Calendar is connected for booking management. Use your registered email only (<span class=&quot;font-bold&quot;>' + (currentUser?.email || 'your registered email') + '</span>) to access meets' : 'Connect your Google Calendar to enable automatic meeting scheduling. Use your registered email (<span class=&quot;font-bold&quot;>' + (currentUser?.email || 'your registered email') + '</span>) to authorize Google Calendar'"></p>
              </div>
              <button 
                *ngIf="!isGoogleCalendarConnected"
                (click)="connectGoogleCalendar()"
                [disabled]="isConnectingCalendar"
                class="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {{ isConnectingCalendar ? 'CONNECTING...' : 'CONNECT CALENDAR' }}
              </button>
              <div *ngIf="isGoogleCalendarConnected" class="flex gap-3">
                <!-- <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">CONNECTED</span> -->
                <button 
                  (click)="disconnectGoogleCalendar()"
                  class="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  DISCONNECT
                </button>
              </div>
            </div>
          </div>
          
          <!-- Connection Requests -->
          <div *ngIf="pendingRequests.length > 0" class="mb-8">
            <h2 class="text-2xl font-bold mb-4">Connection Requests</h2>
            <div *ngFor="let request of pendingRequests">
              <app-connection-request-card 
                [request]="request"
                (requestHandled)="loadDashboardData()">
              </app-connection-request-card>
            </div>
          </div>
          
          <!-- Available Startups -->
          <div class="mb-8">
            <h2 class="text-2xl font-bold mb-4">Available Startups</h2>
            <div *ngIf="matchedStartups.length === 0" class="bg-white border border-black sharp p-6">
              <p class="text-gray-500">No startups available</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" *ngIf="matchedStartups.length > 0">
              <div *ngFor="let startup of matchedStartups" class="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-full">
                
                <!-- Card Header -->
                <div class="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-4 border-b border-gray-200">
                  <div class="flex items-center space-x-3 mb-2">
                    <div class="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                      <span class="text-lg font-bold text-gray-600">{{ startup.first_name?.charAt(0) }}{{ startup.last_name?.charAt(0) }}</span>
                    </div>
                    <div class="flex-1">
                      <h3 class="text-lg font-bold text-gray-900 truncate">{{ startup.first_name }} {{ startup.last_name }}</h3>
                      <p class="text-sm text-gray-600 font-medium truncate">{{ startup.startup_name || 'Startup Founder' }}</p>
                    </div>
                  </div>
                </div>
                
                <!-- Card Body -->
                <div class="p-4 flex-1 flex flex-col">
                  <div class="flex-1">
                    <div class="mb-4">
                      <div class="flex items-center mb-2">
                        <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        <p class="text-xs font-semibold text-gray-700">Location</p>
                      </div>
                      <p class="text-sm text-gray-900">{{ startup.city }}, {{ startup.state }}</p>
                    </div>
                    
                    <!-- <div *ngIf="startup.idea?.idea_description" class="mb-4">
                      <div class="flex items-center mb-2">
                        <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                        </svg>
                        <p class="text-xs font-semibold text-gray-700">Idea Preview</p>
                      </div>
                      <p class="text-sm text-gray-700 line-clamp-2">{{ startup.idea.idea_description }}</p>
                    </div> -->
                    
                    <div class="mb-4">
                      <div class="flex items-center mb-2">
                        <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                        </svg>
                        <p class="text-xs font-semibold text-gray-700">Sectors</p>
                      </div>
                      <div class="min-h-[60px]">
                        <div class="flex flex-wrap gap-1">
                          <span *ngFor="let sector of getStartupSectorArray(startup)" 
                                class="inline-block bg-gray-200 rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                            {{ sector }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Action Buttons -->
                  <div class="flex gap-2 mt-auto">
                    <button *ngIf="startup.idea?.idea_description" (click)="viewIdeaDetails(startup)"
                            class="flex-1 bg-white border-2 border-black text-black px-4 py-3 rounded-lg font-semibold hover:bg-black hover:text-white transition-colors flex items-center justify-center cursor-pointer">
                      VIEW IDEA
                    </button>
                    <button (click)="sendConnectionRequest(startup.id)"
                            class="flex-1 bg-black text-white px-4 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center cursor-pointer">
                      CONNECT
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Startup Dashboard -->
        <div *ngIf="userType === 'startup'" class="max-w-6xl mx-auto">
          <div class="flex justify-between items-center mb-8">
            <div>
              <h1 class="text-4xl font-bold">STARTUP DASHBOARD</h1>
              <p *ngIf="startupName" class="text-xl text-gray-700 mt-1">{{ startupName }}</p>
              <div *ngIf="userSectors.length > 0" class="flex flex-wrap gap-2 mt-2">
                <span class="text-sm text-gray-600">Your Sectors:</span>
                <span *ngFor="let sector of getSectorDisplayNames(userSectors)" 
                      class="inline-block bg-gray-200 rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                  {{ sector }}
                </span>
              </div>
            </div>
            <div class="flex gap-3">
              <a routerLink="/connections" class="bg-white border-2 border-black text-black px-4 py-2 rounded-lg font-semibold hover:bg-black hover:text-white transition-colors cursor-pointer">
                CONNECTIONS
              </a>
              <a routerLink="/scheduled-meetings" class="bg-white border-2 border-black text-black px-4 py-2 rounded-lg font-semibold hover:bg-black hover:text-white transition-colors cursor-pointer">
                MEETINGS
              </a>
              <a routerLink="/profile" class="bg-black text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center gap-2 cursor-pointer">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                </svg>
                PROFILE
              </a>
            </div>
          </div>
          
          <!-- Availability Quick Access -->
          <div class="bg-white rounded-xl shadow-md border border-gray-200 p-6 mb-8">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-xl font-bold mb-2">Meeting Availability</h2>
                <p class="text-gray-600">Set your available time slots for mentors to book sessions with you</p>
              </div>
              <a routerLink="/availability" class="bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors cursor-pointer">
                MANAGE AVAILABILITY
              </a>
            </div>
          </div>
          
          <!-- Connection Requests -->
          <div *ngIf="pendingRequests.length > 0" class="mb-8">
            <h2 class="text-2xl font-bold mb-4">Connection Requests</h2>
            <div *ngFor="let request of pendingRequests">
              <app-connection-request-card 
                [request]="request"
                (requestHandled)="loadDashboardData()">
              </app-connection-request-card>
            </div>
          </div>
          
          <!-- Available Mentors -->
          <div class="mb-8">
            <h2 class="text-2xl font-bold mb-4">Available Mentors</h2>
            <div *ngIf="matchedMentors.length === 0" class="bg-white border border-black sharp p-6">
              <p class="text-gray-500">No mentors available</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" *ngIf="matchedMentors.length > 0">
              <div *ngFor="let mentor of matchedMentors" class="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-full">
                
                <!-- Card Header -->
                <div class="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-4 border-b border-gray-200">
                  <div class="flex items-center space-x-3 mb-2">
                    <div class="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                      <span class="text-lg font-bold text-gray-600">{{ mentor.full_name?.charAt(0) }}</span>
                    </div>
                    <div class="flex-1">
                      <h3 class="text-lg font-bold text-gray-900 truncate">{{ mentor.full_name }}</h3>
                      <p class="text-sm text-gray-600 font-medium truncate">{{ mentor.organization_name }}</p>
                    </div>
                  </div>
                </div>
                
                <!-- Card Body -->
                <div class="p-4 flex-1 flex flex-col">
                  <div class="flex-1">
                    <div class="mb-4">
                      <div class="flex items-center mb-2">
                        <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        <p class="text-xs font-semibold text-gray-700">Location</p>
                      </div>
                      <p class="text-sm text-gray-900">{{ mentor.city }}, {{ mentor.state }}</p>
                    </div>
                    
                    <div class="mb-4">
                      <div class="flex items-center mb-2">
                        <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                        </svg>
                        <p class="text-xs font-semibold text-gray-700">Expertise</p>
                      </div>
                      <div class="min-h-[60px]">
                        <div class="flex flex-wrap gap-1">
                          <span *ngFor="let sector of getMentorSectorArray(mentor)" 
                                class="inline-block bg-gray-200 rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                            {{ sector }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Action Button -->
                  <button (click)="sendConnectionRequest(mentor.id)"
                          class="bg-black text-white px-4 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors w-full cursor-pointer">
                    CONNECT
                  </button>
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
export class DashboardComponent implements OnInit {
  userType: string = '';
  matchedMentors: any[] = [];
  matchedStartups: any[] = [];
  pendingRequests: any[] = [];
  connections: any[] = [];
  currentUser: any = null;
  userSectors: string[] = [];
  startupName: string = '';
  isGoogleCalendarConnected = false;
  isConnectingCalendar = false;

  constructor(
    public authService: AuthService,
    private dashboardService: DashboardService,
    private bookingService: BookingService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
    this.checkGoogleCalendarStatus();
  }

  loadDashboardData() {
    const userType = localStorage.getItem('user_type');
    const userEmail = localStorage.getItem('user_email');
    const userName = localStorage.getItem('user_name');
    
    if (userType) {
      this.userType = userType;
      this.currentUser = {
        email: userEmail,
        name: userName,
        user_type: userType
      };
      
      if (this.userType === 'mentor') {
        this.loadMentorDashboard();
      } else {
        this.loadStartupDashboard();
      }
    }
  }

  loadMentorDashboard() {
    this.dashboardService.getMentorDashboard().subscribe({
      next: (data: any) => {
        console.log('Mentor dashboard data:', data);
        console.log('Raw matched_startups:', data.matched_startups);
        
        // Filter out already connected startups using user_id from connections
        const connectedUserIds = data.connections.map((conn: any) => conn.connected_user?.user_id).filter(Boolean);
        console.log('Connected user IDs:', connectedUserIds);
        
        // For startups, we need to get their EMNUser ID, not Startup model ID
        this.matchedStartups = data.matched_startups
          .filter((startup: any) => {
            // We need to check against the startup's EMNUser ID, not the Startup model ID
            return !connectedUserIds.includes(startup.user_id);
          })
          .sort((a: any, b: any) => (b.match_score || 0) - (a.match_score || 0));
        console.log('Filtered matchedStartups:', this.matchedStartups);
        
        this.userSectors = data.user_sectors || [];
        this.pendingRequests = data.pending_requests;
        this.connections = data.connections;
      },
      error: (error: any) => {
        console.error('Dashboard error:', error);
        if (error.status === 403 && error.error?.error === 'Dashboard access denied') {
          Swal.fire({
            title: 'Access Denied',
            text: error.error.message || 'Your dashboard access is currently disabled. Please contact support.',
            icon: 'warning',
            confirmButtonText: 'OK',
            allowOutsideClick: false,
            allowEscapeKey: false
          });
        } else {
          Swal.fire('Error!', 'Failed to load dashboard data.', 'error');
        }
      }
    });
  }

  loadStartupDashboard() {
    this.dashboardService.getStartupDashboard().subscribe({
      next: (data: any) => {
        // Filter out already connected mentors using user_id from connections
        const connectedUserIds = data.connections.map((conn: any) => conn.connected_user?.user_id).filter(Boolean);
        this.matchedMentors = data.matched_mentors
          .filter((mentor: any) => {
            // We need to check against the mentor's EMNUser ID, not the Mentor model ID
            return !connectedUserIds.includes(mentor.user_id);
          })
          .sort((a: any, b: any) => (b.match_score || 0) - (a.match_score || 0));
        this.userSectors = data.user_sectors || [];
        this.startupName = data.startup_name || '';
        this.pendingRequests = data.pending_requests;
        this.connections = data.connections;
      },
      error: (error: any) => {
        if (error.status === 403 && error.error?.error === 'Dashboard access denied') {
          Swal.fire({
            title: 'Access Denied',
            text: error.error.message || 'Your dashboard access is currently disabled. Please contact support.',
            icon: 'warning',
            confirmButtonText: 'OK',
            allowOutsideClick: false,
            allowEscapeKey: false
          });
        } else {
          Swal.fire('Error!', 'Failed to load dashboard data.', 'error');
        }
      }
    });
  }

  sendConnectionRequest(receiverId: number) {
    Swal.fire({
      title: 'Send Connection Request?',
      text: 'Are you sure you want to send a connection request?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#000000',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, send it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.dashboardService.sendConnectionRequest(receiverId, '').subscribe({
          next: (response: any) => {
            Swal.fire('Success!', 'Connection request sent successfully!', 'success');
            this.loadDashboardData(); // Refresh data
          },
          error: (error: any) => {
            const message = error.error?.error || 'Failed to send connection request';
            Swal.fire('Error!', message, 'error');
          }
        });
      }
    });
  }

  checkGoogleCalendarStatus() {
    const userType = localStorage.getItem('user_type');
    if (userType === 'mentor') {
      this.bookingService.checkGoogleCalendarStatus().subscribe({
        next: (response) => {
          this.isGoogleCalendarConnected = response.connected;
        },
        error: (error) => {
          this.isGoogleCalendarConnected = false;
        }
      });
    }
  }

  connectGoogleCalendar() {
    this.isConnectingCalendar = true;
    const userEmail = localStorage.getItem('user_email') || 'your registered email';
    
    this.bookingService.connectGoogleCalendar().subscribe({
      next: (response) => {
        this.isConnectingCalendar = false;
        if (response.auth_url) {
          window.open(response.auth_url, '_blank', 'width=500,height=600');
          
          Swal.fire({
            title: 'Google Calendar',
            text: `Please use your registered email (${userEmail}) to authorize Google Calendar in the popup window`,
            icon: 'info',
            background: '#333',
            color: '#fff'
          });
          
          this.startCalendarStatusPolling();
        }
      },
      error: (error) => {
        this.isConnectingCalendar = false;
        Swal.fire({
          title: 'Error',
          text: 'Failed to connect Google Calendar',
          icon: 'error',
          background: '#333',
          color: '#fff'
        });
      }
    });
  }

  startCalendarStatusPolling() {
    const pollInterval = setInterval(() => {
      this.bookingService.checkGoogleCalendarStatus().subscribe({
        next: (response) => {
          if (response.connected) {
            clearInterval(pollInterval);
            this.isGoogleCalendarConnected = true;
            window.location.reload();
          }
        },
        error: () => {
          // Continue polling on error
        }
      });
    }, 2000);
    
    // Stop polling after 2 minutes
    setTimeout(() => clearInterval(pollInterval), 120000);
  }

  disconnectGoogleCalendar() {
    Swal.fire({
      title: 'Disconnect Google Calendar?',
      text: 'This will remove your Google Calendar integration. You can reconnect anytime.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Disconnect',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc2626'
    }).then((result) => {
      if (result.isConfirmed) {
        this.bookingService.disconnectGoogleCalendar().subscribe({
          next: () => {
            this.isGoogleCalendarConnected = false;
            Swal.fire({
              title: 'Disconnected',
              text: 'Google Calendar has been disconnected successfully',
              icon: 'success'
            });
          },
          error: () => {
            // Even if API fails, update UI (token might be invalid anyway)
            this.isGoogleCalendarConnected = false;
            Swal.fire({
              title: 'Disconnected',
              text: 'Google Calendar has been disconnected',
              icon: 'success'
            });
          }
        });
      }
    });
  }

  getSectorDisplayNames(sectors: string[]): string[] {
    const mentorSectorMap: { [key: string]: string } = {
      'blockchain': 'Blockchain / Deep Learning / Web3',
      'fmcg': 'FMCG',
      'saas': 'SaaS',
      'foodtech': 'FoodTech',
      'edutech': 'EduTech',
      'fintech': 'FinTech',
      'biotech': 'BioTech',
      'ecommerce': 'E-Commerce',
      'healthcare': 'Healthcare',
      'consulting': 'Consulting',
      'agriculture': 'Agriculture',
      'iot': 'IoT',
      'manufacturing': 'Manufacturing',
      'greentech': 'GreenTech and Renewable Technology',
      'it': 'IT',
      'wearable': 'Wearable Tech',
      'chemical': 'Chemical',
      'bigdata': 'Big Data and Analysis',
      'social': 'Social Startups',
      'logistics': 'Logistics & Supply Chain'
    };
    
    const startupSectorMap: { [key: string]: string } = {
      'DLT/Blockchain': 'DLT/Blockchain',
      'FMCG': 'FMCG',
      'Hardware': 'Hardware',
      'SAAS': 'Software as a Service',
      'Foodtech': 'FoodTech',
      'Edutech': 'EduTech',
      'E-Commerce': 'E-Commerce and Online Market Place',
      'Biotech': 'Biotechnical',
      'Healthcare': 'Tech Healthcare',
      'Consult': 'Consult',
      'Fintech': 'FinTech',
      'AI': 'Artificial Intelligence',
      'Mobility': 'Mobility',
      'EV and Infrastructure': 'EV and Infrastructure',
      'Supply Chain': 'Supply Chain',
      'Logistics': 'Logistics',
      'Edge Industry': 'Edge Industry',
      'Big Data': 'Big Data',
      'Agriculture': 'Agriculture',
      'IoT': 'IoT',
      'Wearable Tech': 'Wearable Tech',
      'IT': 'Information Technology',
      'Manufacturing': 'Manufacturing',
      'Chemicals': 'Chemicals',
      'Security': 'Security',
      'Energy': 'Greentech and Renewable Energy',
      'Others': 'Others'
    };
    
    return sectors.filter(s => s).map(sector => 
      mentorSectorMap[sector] || startupSectorMap[sector] || sector
    );
  }

  getStartupSectorArray(startup: any): string[] {
    const sectors = [startup.sector_1, startup.sector_2, startup.sector_3]
      .filter(s => s);
    return this.getSectorDisplayNames(sectors);
  }

  getMentorSectorArray(mentor: any): string[] {
    const sectors = [mentor.preferred_sector_1, mentor.preferred_sector_2, mentor.preferred_sector_3]
      .filter(s => s);
    return this.getSectorDisplayNames(sectors);
  }

  getUserEmail(): string {
    return localStorage.getItem('user_email') || 'your registered email';
  }

  viewIdeaDetails(startup: any) {
    const ideaDescription = startup.idea?.idea_description || 'No idea description available';
    const startupName = startup.startup_name || `${startup.first_name} ${startup.last_name}'s Startup`;
    
    Swal.fire({
      title: startupName,
      text: ideaDescription,
      icon: 'info',
      confirmButtonText: 'Close',
      confirmButtonColor: '#000000',
      width: '600px'
    });
  }

}