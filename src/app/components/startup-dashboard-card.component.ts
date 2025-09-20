import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { UserDetailsModalComponent } from './user-details-modal.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-startup-dashboard-card',
  standalone: true,
  imports: [CommonModule, UserDetailsModalComponent],
  template: `
    <div class="bg-white border border-black sharp p-6 hover:shadow-lg transition-shadow">
      <div class="flex items-center mb-4">
        <img 
          [src]="startup.profile_image || '/assets/filler.png'" 
          [alt]="startup.first_name + ' ' + startup.last_name"
          class="w-16 h-16 rounded-full object-cover border-2 border-black mr-4"
        >
        <div>
          <h3 class="text-xl font-bold">{{ startup.first_name }} {{ startup.last_name }}</h3>
          <p class="text-gray-600">{{ startup.startup_name || 'Startup Founder' }}</p>
          <p class="text-sm text-gray-500">{{ startup.city }}, {{ startup.state }}</p>
        </div>
      </div>
      
      <div class="mb-4" *ngIf="getSectors().length > 0">
        <p class="text-sm font-semibold mb-2">Sectors:</p>
        <div class="flex flex-wrap gap-2">
          <span *ngFor="let sector of getSectors()" 
                class="px-2 py-1 bg-black text-white text-xs sharp">
            {{ sector }}
          </span>
        </div>
      </div>
      
      <div class="flex gap-2">
        <button 
          (click)="onViewDetails()"
          class="flex-1 bg-white border-2 border-black text-black px-4 py-2 sharp font-bold hover:bg-black hover:text-white transition-colors">
          VIEW DETAILS
        </button>
        <button 
          (click)="onConnect()"
          class="flex-1 bg-black text-white px-4 py-2 sharp font-bold hover:bg-gray-800 transition-colors">
          CONNECT
        </button>
      </div>
      
      <button 
        *ngIf="startup.calendly_link"
        (click)="openCalendly()"
        class="w-full mt-2 bg-blue-600 text-white px-4 py-2 sharp font-bold hover:bg-blue-700 transition-colors">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
        SCHEDULE MEETING
      </button>
    </div>
    
    <app-user-details-modal
      [isOpen]="showModal"
      [user]="startup"
      [userType]="'startup'"
      (close)="showModal = false"
      (connect)="onConnect()">
    </app-user-details-modal>
  `
})
export class StartupDashboardCardComponent {
  @Input() startup: any;
  showModal = false;

  constructor(private apiService: ApiService) {}

  getSectors(): string[] {
    const sectors = [];
    if (this.startup.sector_1) sectors.push(this.startup.sector_1);
    if (this.startup.sector_2) sectors.push(this.startup.sector_2);
    return sectors;
  }

  onViewDetails() {
    this.showModal = true;
  }

  onConnect() {
    this.apiService.post('/send-connection-request/', {
      receiver_id: this.startup.id
    }).subscribe({
      next: (response: any) => {
        Swal.fire('Request Sent!', 'Connection request sent successfully.', 'success');
      },
      error: (error: any) => {
        const message = error.error?.error || 'Failed to send connection request.';
        Swal.fire('Error!', message, 'error');
      }
    });
  }

  openCalendly() {
    if (this.startup.calendly_link) {
      window.open(this.startup.calendly_link, '_blank');
    }
  }
}