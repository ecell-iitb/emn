import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { BookingService } from '../../services/booking.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-availability',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar [forceDarkBg]="true"></app-navbar>
    
    <section class="min-h-screen bg-white flex items-center justify-center py-12 px-4 pt-24">
      <div class="max-w-4xl w-full">
        <div class="bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden">
          
          <!-- Header -->
          <div class="bg-black p-8 text-white">
            <div class="text-center">
              <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h2 class="text-3xl font-bold">Weekly Availability</h2>
              <p class="text-gray-300 mt-2">Set your available time slots for each day</p>
            </div>
          </div>

          <div class="p-8">
            <!-- Weekly Availability -->
            <div class="space-y-6">
              <div 
                *ngFor="let day of weekDays; let i = index" 
                class="bg-gray-50 border border-gray-200 rounded-lg p-6"
              >
                <div class="flex items-center space-x-4 mb-4">
                  <!-- Toggle Switch -->
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      [(ngModel)]="day.enabled"
                      class="sr-only peer"
                    >
                    <div class="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
                  </label>
                  
                  <!-- Day Name -->
                  <span class="text-lg font-semibold text-gray-900 w-24">{{ day.name }}</span>
                </div>
                
                <!-- Time Slots -->
                <div *ngIf="day.enabled" class="ml-15 space-y-3">
                  <div 
                    *ngFor="let slot of day.timeSlots; let j = index" 
                    class="flex items-center space-x-3"
                  >
                    <select 
                      [(ngModel)]="slot.startTime"
                      class="px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    >
                      <option *ngFor="let time of timeOptions" [value]="time">{{ formatTime(time) }}</option>
                    </select>
                    <span class="text-gray-500 font-medium">to</span>
                    <select 
                      [(ngModel)]="slot.endTime"
                      class="px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    >
                      <option *ngFor="let time of getEndTimeOptions(slot.startTime)" [value]="time">{{ formatTime(time) }}</option>
                    </select>
                    <button 
                      *ngIf="day.timeSlots.length > 1"
                      (click)="removeTimeSlot(i, j)"
                      class="bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition-all"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div class="flex space-x-3 mt-4">
                    <button 
                      (click)="addTimeSlot(i)"
                      class="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 text-sm font-medium transition-all"
                    >
                      + Add Time Slot
                    </button>
                    <button 
                      (click)="showCopyModal(i)"
                      class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 text-sm font-medium transition-all"
                    >
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                      </svg>
                      Copy to Other Days
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Save Button -->
            <div class="mt-8 text-center">
              <button 
                (click)="saveAvailability()"
                [disabled]="isLoading"
                class="bg-black text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50"
              >
                <span *ngIf="isLoading" class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
                <span *ngIf="!isLoading">Save Availability</span>
              </button>
            </div>
          </div>
        </div>
      </div>

    </section>

    <app-footer></app-footer>
  `
})
export class AvailabilityComponent implements OnInit {
  isLoading = false;
  readonly slotDuration = 30;
  timeOptions: string[] = [];
  
  weekDays = [
    { name: 'Monday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] },
    { name: 'Tuesday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] },
    { name: 'Wednesday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] },
    { name: 'Thursday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] },
    { name: 'Friday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] },
    { name: 'Saturday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] },
    { name: 'Sunday', enabled: false, timeSlots: [{ startTime: '09:00', endTime: '17:00' }] }
  ];

  constructor(private bookingService: BookingService) {}

  ngOnInit() {
    this.generateTimeOptions();
    this.loadWeeklyAvailability();
  }

  generateTimeOptions() {
    this.timeOptions = [];
    const totalMinutes = 24 * 60; // 24 hours in minutes
    
    for (let minutes = 0; minutes < totalMinutes; minutes += this.slotDuration) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      const timeString = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
      this.timeOptions.push(timeString);
    }
  }

  formatTime(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'pm' : 'am';
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    const displayMinutes = minutes === 0 ? '' : `:${minutes.toString().padStart(2, '0')}`;
    return `${displayHours}${displayMinutes}${period}`;
  }

  getEndTimeOptions(startTime: string): string[] {
    return this.timeOptions; // Return all time options, independent of start time
  }

  updateEndTime(dayIndex: number, slotIndex: number) {
    // No auto-update of end time - user can select any end time
  }

  toggleDay(index: number) {
    this.weekDays[index].enabled = !this.weekDays[index].enabled;
    console.log(`Toggled ${this.weekDays[index].name} to ${this.weekDays[index].enabled}`);
  }

  loadWeeklyAvailability() {
    this.bookingService.getWeeklyAvailability().subscribe({
      next: (response) => {
        if (response.days && response.days.length > 0) {
          response.days.forEach((day: any) => {
            if (day.weekday < this.weekDays.length) {
              this.weekDays[day.weekday].enabled = day.enabled;
              if (day.time_slots && day.time_slots.length > 0) {
                this.weekDays[day.weekday].timeSlots = day.time_slots;
              }
            }
          });
        }
      },
      error: (error) => {
        console.error('Failed to load weekly availability', error);
      }
    });
  }

  addTimeSlot(dayIndex: number) {
    this.weekDays[dayIndex].timeSlots.push({ startTime: '09:00', endTime: '17:00' });
  }

  removeTimeSlot(dayIndex: number, slotIndex: number) {
    this.weekDays[dayIndex].timeSlots.splice(slotIndex, 1);
  }

  showCopyModal(dayIndex: number) {
    const sourceDay = this.weekDays[dayIndex];
    const otherDays = this.weekDays
      .map((day, index) => ({ name: day.name, index }))
      .filter((_, index) => index !== dayIndex);

    const checkboxOptions = otherDays.map(day => 
      `<label style="display: flex; align-items: center; margin: 8px 0; padding: 8px; background: #f9fafb; border-radius: 6px;">
        <input type="checkbox" value="${day.index}" style="margin-right: 8px;">
        <span>${day.name}</span>
      </label>`
    ).join('');

    Swal.fire({
      title: 'Copy Times to Other Days',
      html: `
        <div style="text-align: left; margin: 16px 0;">
          <p style="margin-bottom: 12px; font-weight: 600;">Copy ${sourceDay.name}'s schedule to:</p>
          <div id="dayCheckboxes">
            ${checkboxOptions}
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Copy Times',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#000000',
      cancelButtonColor: '#6b7280',
      preConfirm: () => {
        const checkboxes = document.querySelectorAll('#dayCheckboxes input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(cb => parseInt((cb as HTMLInputElement).value));
      }
    }).then((result) => {
      if (result.isConfirmed && result.value.length > 0) {
        result.value.forEach((targetIndex: number) => {
          this.weekDays[targetIndex].timeSlots = JSON.parse(JSON.stringify(sourceDay.timeSlots));
          this.weekDays[targetIndex].enabled = true;
        });
        Swal.fire('Success', 'Times copied to selected days!', 'success');
      }
    });
  }

  saveAvailability() {
    this.isLoading = true;
    const availabilityData = {
      slot_duration: this.slotDuration,
      days: this.weekDays.map((day, index) => ({
        weekday: index,
        enabled: day.enabled,
        time_slots: day.timeSlots
      }))
    };

    console.log('Saving availability data:', availabilityData);

    this.bookingService.saveWeeklyAvailability(availabilityData).subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('Save response:', response);
        Swal.fire('Success', 'Weekly availability saved successfully!', 'success');
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Save error:', error);
        Swal.fire('Error', 'Failed to save availability', 'error');
      }
    });
  }
}