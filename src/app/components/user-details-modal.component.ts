import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-user-details-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" (click)="onClose()">
      <div class="bg-white border-2 border-black sharp max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto" (click)="$event.stopPropagation()">
        <div class="p-6 text-black">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold text-black">{{ userType === 'mentor' ? 'Mentor' : 'Startup' }} Details</h2>
            <button (click)="onClose()" class="text-2xl font-bold text-black hover:text-gray-600">&times;</button>
          </div>
          
          <!-- Mentor Details -->
          <div *ngIf="userType === 'mentor'" class="space-y-4 text-black">
            <div class="flex items-center mb-4">
              <img [src]="user.profile_image || '/assets/mentor.jpg'" 
                   [alt]="user.full_name"
                   class="w-20 h-20 rounded-full object-cover border-2 border-black mr-4">
              <div>
                <h3 class="text-xl font-bold">{{ user.full_name }}</h3>
                <p class="text-gray-600">{{ user.organization_name }}</p>
              </div>
            </div>
            
            <div><strong>Location:</strong> {{ user.city }}, {{ user.state }}</div>
            
            <div *ngIf="getMentorSectors().length > 0">
              <strong>Expertise:</strong>
              <div class="flex flex-wrap gap-2 mt-2">
                <span *ngFor="let sector of getMentorSectors()" 
                      class="px-2 py-1 bg-black text-white text-xs sharp">
                  {{ sector }}
                </span>
              </div>
            </div>
            
            <div *ngIf="user.stakeholder_types?.length > 0">
              <strong>Stakeholder Types:</strong>
              <div class="flex flex-wrap gap-2 mt-2">
                <span *ngFor="let type of user.stakeholder_types" 
                      class="px-2 py-1 bg-gray-200 text-black text-xs sharp">
                  {{ type }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- Startup Details -->
          <div *ngIf="userType === 'startup'" class="space-y-4 text-black">
            <div class="flex items-center mb-4">
              <img [src]="user.profile_image || '/assets/filler.png'" 
                   [alt]="user.first_name + ' ' + user.last_name"
                   class="w-20 h-20 rounded-full object-cover border-2 border-black mr-4">
              <div>
                <h3 class="text-xl font-bold">{{ user.first_name }} {{ user.last_name }}</h3>
                <p class="text-gray-600">{{ user.startup_name || 'Startup Founder' }}</p>
              </div>
            </div>
            
            <div><strong>Location:</strong> {{ user.city }}, {{ user.state }}</div>
            
            <div *ngIf="getStartupSectors().length > 0">
              <strong>Sectors:</strong>
              <div class="flex flex-wrap gap-2 mt-2">
                <span *ngFor="let sector of getStartupSectors()" 
                      class="px-2 py-1 bg-black text-white text-xs sharp">
                  {{ sector }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="mt-6 space-y-2">
            <div class="flex gap-2">
              <button *ngIf="!hideConnectButton" (click)="onConnect()" 
                      class="flex-1 bg-black text-white px-4 py-2 sharp font-bold hover:bg-gray-800">
                CONNECT
              </button>
              <button (click)="onClose()" 
                      [class]="hideConnectButton ? 'w-full' : 'flex-1'"
                      class="bg-white border-2 border-black text-black px-4 py-2 sharp font-bold hover:bg-black hover:text-white">
                CLOSE
              </button>
            </div>
            
            <button *ngIf="user?.calendly_link" (click)="openCalendly()" 
                    class="w-full bg-blue-600 text-white px-4 py-2 sharp font-bold hover:bg-blue-700">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              SCHEDULE MEETING
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class UserDetailsModalComponent {
  @Input() isOpen = false;
  @Input() user: any = null;
  @Input() userType: 'mentor' | 'startup' = 'mentor';
  @Input() hideConnectButton = false;
  @Output() close = new EventEmitter<void>();
  @Output() connect = new EventEmitter<any>();

  onClose() {
    this.close.emit();
  }

  onConnect() {
    this.connect.emit(this.user);
    this.onClose();
  }

  getMentorSectors(): string[] {
    if (!this.user) return [];
    const sectors = [];
    if (this.user.preferred_sector_1) sectors.push(this.user.preferred_sector_1);
    if (this.user.preferred_sector_2) sectors.push(this.user.preferred_sector_2);
    if (this.user.preferred_sector_3) sectors.push(this.user.preferred_sector_3);
    return sectors;
  }

  getStartupSectors(): string[] {
    if (!this.user) return [];
    const sectors = [];
    if (this.user.sector_1) sectors.push(this.user.sector_1);
    if (this.user.sector_2) sectors.push(this.user.sector_2);
    return sectors;
  }

  openCalendly() {
    if (this.user?.calendly_link) {
      window.open(this.user.calendly_link, '_blank');
    }
  }
}