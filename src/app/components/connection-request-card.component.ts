import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-connection-request-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-3">
      <div class="p-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3 flex-1">
            <div class="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
              <span class="text-sm font-bold text-gray-600">{{ request.sender_name?.charAt(0) }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-base font-bold text-gray-900 truncate">{{ request.sender_name }}</h3>
              <p class="text-xs text-gray-500">{{ request.created_at | date:'short' }}</p>
            </div>
          </div>
          <div class="flex gap-2 ml-4">
            <button 
              (click)="onAccept()"
              [disabled]="isLoading"
              class="bg-black text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 cursor-pointer">
              ACCEPT
            </button>
            <button 
              (click)="onDecline()"
              [disabled]="isLoading"
              class="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer">
              DECLINE
            </button>
          </div>
        </div>
        <div *ngIf="request.message" class="mt-3 pl-13">
          <p class="text-sm text-gray-600 line-clamp-2">{{ request.message }}</p>
        </div>
      </div>
    </div>
  `
})
export class ConnectionRequestCardComponent {
  @Input() request: any;
  @Output() requestHandled = new EventEmitter<void>();
  
  isLoading = false;

  constructor(private apiService: ApiService) {}

  onAccept() {
    this.isLoading = true;
    this.apiService.post(`/respond-connection-request/${this.request.id}/`, {
      action: 'accept'
    }).subscribe({
      next: () => {
        this.isLoading = false;
        Swal.fire('Connected!', 'Connection request accepted successfully.', 'success');
        this.requestHandled.emit();
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire('Error!', 'Failed to accept connection request.', 'error');
      }
    });
  }

  onDecline() {
    this.isLoading = true;
    this.apiService.post(`/respond-connection-request/${this.request.id}/`, {
      action: 'decline'
    }).subscribe({
      next: () => {
        this.isLoading = false;
        Swal.fire('Declined', 'Connection request declined.', 'info');
        this.requestHandled.emit();
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire('Error!', 'Failed to decline connection request.', 'error');
      }
    });
  }
}