import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { BookingService } from '../../services/booking.service';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar [forceDarkBg]="true"></app-navbar>
    
    <section class="min-h-screen bg-white flex items-center justify-center py-12 px-4 pt-24">
      <div class="max-w-6xl w-full">
        <div class="bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden">
          
          <!-- Header -->
          <div class="bg-black p-6 text-white">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                  <span class="text-lg font-bold text-gray-600">{{ getInitials(selectedStartup) }}</span>
                </div>
                <div>
                  <h2 class="text-2xl font-bold">{{ rescheduleId ? 'Reschedule Meeting' : 'Book Meeting' }}</h2>
                  <p class="text-gray-300 mt-1">with {{ selectedStartup?.first_name }} {{ selectedStartup?.last_name }} • {{ slotDuration }} minutes</p>
                </div>
              </div>
              <button (click)="goBack()" class="text-white hover:text-gray-300 transition-colors">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>

          <div class="p-6">
            <!-- Desktop Layout -->
            <div class="hidden lg:grid lg:grid-cols-5 gap-6">
              <!-- Calendar Section -->
              <div class="lg:col-span-3">
                <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold text-gray-900">{{ currentMonth | date:'MMMM yyyy' }}</h3>
                    <div class="flex gap-1">
                      <button (click)="previousMonth()" 
                              class="p-1.5 hover:bg-gray-200 rounded-lg transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="#000" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                        </svg>
                      </button>
                      <button (click)="nextMonth()" 
                              class="p-1.5 hover:bg-gray-200 rounded-lg transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="#000" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  <!-- Calendar Grid -->
                  <div class="grid grid-cols-7 gap-1 mb-2">
                    <div *ngFor="let day of weekDaysHeader" 
                         class="text-center text-xs font-semibold text-gray-500 p-2">
                      {{ day }}
                    </div>
                  </div>
                  
                  <div class="grid grid-cols-7 gap-1">
                    <div *ngFor="let date of calendarDates" 
                         class="aspect-square flex items-center justify-center text-sm cursor-pointer transition-all duration-200 rounded-lg"
                         [class]="getDateClass(date)"
                         (click)="selectDate(date)">
                      {{ date?.getDate() || '' }}
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Desktop Time Slots Section -->
              <div class="lg:col-span-2">
                <div class="bg-white border border-gray-200 rounded-lg">
                  <div *ngIf="!selectedDate" class="flex items-center justify-center text-gray-500 p-8 h-64">
                    <div class="text-center">
                      <svg class="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                      </svg>
                      <h3 class="font-bold text-lg mb-2">Select a Date</h3>
                      <p class="text-sm">Choose a date from the calendar to see available time slots</p>
                    </div>
                  </div>
                  
                  <div *ngIf="selectedDate">
                    <div class="p-4 border-b border-gray-200">
                      <h3 class="font-bold text-lg text-gray-900">{{ selectedDate | date:'EEEE, MMMM d' }}</h3>
                    </div>
                    
                    <div *ngIf="selectedDateSlots.length === 0" class="flex items-center justify-center text-gray-500 p-8 h-64">
                      <div class="text-center">
                        <svg class="w-10 h-10 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <p class="font-medium">No slots available</p>
                        <p class="text-sm">Try selecting another date</p>
                      </div>
                    </div>
                    
                    <div *ngIf="selectedDateSlots.length > 0" class="p-4 space-y-2 max-h-146 overflow-y-auto">
                      <button *ngFor="let slot of selectedDateSlots" 
                              (click)="showBookingConfirmation(slot)"
                              class="w-full p-3 border-2 border-gray-200 bg-gray-50 hover:bg-gray-100 text-black rounded-lg text-left transition-all duration-200 flex items-center justify-between cursor-pointer">
                        <div>
                          <span class="font-semibold text-base">{{ slot.time }}</span>
                          <p class="text-sm opacity-75">{{ slotDuration }} minutes</p>
                        </div>
                        <span class="w-3 h-3 bg-green-500 rounded-full"></span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Mobile Layout -->
            <div class="lg:hidden space-y-6">
              <!-- Mobile Calendar -->
              <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div class="flex justify-between items-center mb-4">
                  <h3 class="text-lg font-semibold text-gray-900">{{ currentMonth | date:'MMM yyyy' }}</h3>
                  <div class="flex gap-1">
                    <button (click)="previousMonth()" class="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                      </svg>
                    </button>
                    <button (click)="nextMonth()" class="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div class="grid grid-cols-7 gap-1 mb-2">
                  <div *ngFor="let day of weekDaysHeader" class="text-center text-xs font-semibold text-gray-500 p-2">
                    {{ day.substring(0,1) }}
                  </div>
                </div>
                
                <div class="grid grid-cols-7 gap-1">
                  <div *ngFor="let date of calendarDates" 
                       class="aspect-square flex items-center justify-center text-sm cursor-pointer transition-all duration-200 rounded-lg"
                       [class]="getDateClass(date)"
                       (click)="selectDate(date)">
                    {{ date?.getDate() || '' }}
                  </div>
                </div>
              </div>
              
              <!-- Mobile Time Slots -->
              <div *ngIf="selectedDate" class="bg-white border border-gray-200 rounded-lg">
                <div class="p-4 border-b border-gray-200">
                  <h3 class="font-bold text-lg text-gray-900">{{ selectedDate | date:'EEEE' }}</h3>
                  <p class="text-gray-600 text-sm">{{ selectedDate | date:'MMMM d, yyyy' }}</p>
                </div>
                
                <div *ngIf="selectedDateSlots.length === 0" class="p-8 text-center text-gray-500">
                  <svg class="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <p class="font-medium">No slots available</p>
                  <p class="text-sm">Try selecting another date</p>
                </div>
                
                <div *ngIf="selectedDateSlots.length > 0" class="p-4 space-y-3 max-h-96 overflow-y-auto">
                  <button *ngFor="let slot of selectedDateSlots" 
                          (click)="showBookingConfirmation(slot)"
                          class="w-full p-4 border-2 border-gray-200 bg-gray-50 hover:bg-gray-100 text-black rounded-lg text-left transition-all duration-200 flex items-center justify-between cursor-pointer">
                    <div>
                      <span class="font-semibold text-lg">{{ slot.time }}</span>
                      <p class="text-sm opacity-75">{{ slotDuration }} minutes</p>
                    </div>
                    <span class="w-3 h-3 bg-green-500 rounded-full"></span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Mobile Floating Book Button -->
    <div *ngIf="selectedSlot" class="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-50 safe-area-inset-bottom">
      <button (click)="showBookingConfirmation()"
              [disabled]="isBooking"
              class="w-full bg-black text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50">
        <span *ngIf="!isBooking">{{ rescheduleId ? 'Reschedule Meeting' : 'Book Meeting' }}</span>
        <span *ngIf="isBooking" class="flex items-center justify-center">
          <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Booking...
        </span>
      </button>
    </div>
    
    <!-- Mobile Bottom Padding -->
    <div *ngIf="selectedSlot" class="lg:hidden h-20"></div>

    <app-footer></app-footer>
  `
})
export class BookingComponent implements OnInit {
  selectedStartup: any = null;
  availableSlots: any[] = [];
  selectedSlot: any = null;
  isBooking = false;
  slotDuration = 30;
  rescheduleId: string | null = null;
  bookedSlots: any[] = [];
  
  // Calendar properties
  currentMonth = new Date();
  selectedDate: Date | null = null;
  calendarDates: (Date | null)[] = [];
  selectedDateSlots: any[] = [];
  weekDaysHeader = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingService,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['startup']) {
        this.selectedStartup = JSON.parse(params['startup']);
        this.rescheduleId = params['reschedule'] || null;
        this.loadAvailableSlots(this.selectedStartup.id);
        this.generateCalendar();
      } else {
        this.router.navigate(['/connections']);
      }
    });
  }

  goBack() {
    if (this.rescheduleId) {
      this.router.navigate(['/scheduled-meetings']);
    } else {
      this.router.navigate(['/connections']);
    }
  }

  getInitials(user: any): string {
    const firstName = user?.first_name || '';
    const lastName = user?.last_name || '';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  loadAvailableSlots(startupId: number) {
    this.bookingService.getAvailableSlots(startupId.toString()).subscribe({
      next: (slots) => {
        this.slotDuration = slots.slot_duration || 30;
        this.availableSlots = this.generateBookableSlots(slots);
        this.loadBookedSlots(startupId);
      },
      error: (error) => {
        Swal.fire('Error', 'Failed to load available slots', 'error');
      }
    });
  }

  loadBookedSlots(startupId: number) {
    this.apiService.get(`/meetings/booked-slots/${startupId}/`).subscribe({
      next: (data: any) => {
        this.bookedSlots = data.booked_slots || [];
        this.filterAvailableSlots();
      },
      error: (error) => {
        console.error('Failed to load booked slots:', error);
      }
    });
  }

  filterAvailableSlots() {
    // Filter out booked slots from available slots
    this.availableSlots = this.availableSlots.filter(slot => {
      return !this.bookedSlots.some(booked => {
        const bookedStart = new Date(booked.start_time);
        const bookedEnd = new Date(booked.end_time);
        
        // Check if the slot overlaps with any booked slot
        return (
          (slot.startTime >= bookedStart && slot.startTime < bookedEnd) ||
          (slot.endTime > bookedStart && slot.endTime <= bookedEnd) ||
          (slot.startTime <= bookedStart && slot.endTime >= bookedEnd)
        );
      });
    });
    
    // Update selected date slots if a date is selected
    if (this.selectedDate) {
      this.selectedDateSlots = this.availableSlots
        .filter(slot => slot.date.toDateString() === this.selectedDate!.toDateString())
        .map(slot => ({ ...slot, selected: false }));
    }
  }

  generateBookableSlots(weeklyData: any): any[] {
    const slots: any[] = [];
    const today = new Date();
    
    for (let i = 0; i < 60; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const weekday = date.getDay() === 0 ? 6 : date.getDay() - 1;
      
      if (weeklyData.slot_duration && weeklyData.days) {
        const dayData = weeklyData.days.find((d: any) => d.weekday === weekday && d.enabled);
        if (dayData && dayData.time_slots) {
          dayData.time_slots.forEach((timeSlot: any) => {
            const slotDuration = weeklyData.slot_duration;
            const startTime = this.parseTime(timeSlot.startTime);
            const endTime = this.parseTime(timeSlot.endTime);
            
            let currentTime = startTime;
            while (currentTime < endTime) {
              const slotStart = new Date(date);
              slotStart.setHours(Math.floor(currentTime / 60), currentTime % 60, 0, 0);
              
              const slotEnd = new Date(slotStart);
              slotEnd.setMinutes(slotEnd.getMinutes() + slotDuration);
              
              if (slotStart > new Date()) {
                slots.push({
                  date: new Date(date),
                  startTime: slotStart,
                  endTime: slotEnd,
                  time: this.formatSlotTime(slotStart),
                  selected: false
                });
              }
              
              currentTime += slotDuration;
            }
          });
        }
      }
    }
    
    return slots;
  }

  parseTime(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  formatSlotTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  }

  generateCalendar() {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    this.calendarDates = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      if (date < firstDay || date > lastDay) {
        this.calendarDates.push(null);
      } else {
        this.calendarDates.push(date);
      }
    }
  }
  
  previousMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.currentMonth = new Date(this.currentMonth);
    this.generateCalendar();
  }
  
  nextMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.currentMonth = new Date(this.currentMonth);
    this.generateCalendar();
  }
  
  getDateClass(date: Date | null): string {
    if (!date) return 'text-gray-300';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateToCheck = new Date(date);
    dateToCheck.setHours(0, 0, 0, 0);
    
    const hasSlots = this.availableSlots.some(slot => 
      slot.date.toDateString() === date.toDateString()
    );
    
    const isCurrentMonth = date.getMonth() === this.currentMonth.getMonth() && 
                          date.getFullYear() === this.currentMonth.getFullYear();
    
    let classes = '';
    
    if (!isCurrentMonth) {
      classes = 'text-gray-300';
    } else if (dateToCheck < today) {
      classes = 'text-gray-300 cursor-not-allowed';
    } else if (this.selectedDate && date.toDateString() === this.selectedDate.toDateString()) {
      classes = 'bg-black text-white font-bold';
    } else if (hasSlots) {
      classes = 'bg-green-100 text-green-800 hover:bg-green-200 font-medium cursor-pointer';
    } else {
      classes = 'text-gray-400 hover:bg-gray-50 cursor-pointer';
    }
    
    return classes;
  }
  
  selectDate(date: Date | null) {
    if (!date) return;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDateOnly = new Date(date);
    selectedDateOnly.setHours(0, 0, 0, 0);
    
    if (selectedDateOnly < today) return;
    
    this.selectedDate = date;
    this.selectedDateSlots = this.availableSlots
      .filter(slot => slot.date.toDateString() === date.toDateString())
      .map(slot => ({ ...slot, selected: false }));
    this.selectedSlot = null;
  }

  selectTimeSlot(slot: any) {
    this.selectedDateSlots.forEach(s => s.selected = false);
    slot.selected = true;
    this.selectedSlot = slot;
  }

  showBookingConfirmation(slot?: any) {
    if (slot) {
      this.selectedSlot = slot;
    }
    if (!this.selectedSlot) return;
    
    const userName = `${this.selectedStartup.first_name} ${this.selectedStartup.last_name}`;
    const dateStr = this.selectedSlot.startTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const timeStr = this.selectedSlot.time;
    
    Swal.fire({
      title: 'Confirm Booking',
      html: `
        <div class="text-left">
          <p class="mb-3"><strong>Meeting with:</strong> ${userName}</p>
          <p class="mb-3"><strong>Date:</strong> ${dateStr}</p>
          <p class="mb-3"><strong>Time:</strong> ${timeStr}</p>
          <p class="mb-3"><strong>Duration:</strong> ${this.slotDuration} minutes</p>
          <p class="text-sm text-gray-600">A Google Meet link will be provided after booking.</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Confirm Booking',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#000000',
      cancelButtonColor: '#6b7280'
    }).then((result) => {
      if (result.isConfirmed) {
        this.confirmBooking();
      }
    });
  }

  confirmBooking() {
    if (!this.selectedSlot) return;
    
    this.isBooking = true;
    
    if (this.rescheduleId) {
      // Reschedule existing meeting
      const rescheduleData = {
        meeting_id: this.rescheduleId,
        start_time: this.selectedSlot.startTime.toISOString(),
        end_time: this.selectedSlot.endTime.toISOString()
      };
      
      this.apiService.post('/meetings/reschedule/', rescheduleData).subscribe({
        next: (response) => {
          this.isBooking = false;
          Swal.fire({
            title: 'Meeting Rescheduled!',
            html: `
              <p>Your meeting has been rescheduled.</p>
              <p><strong>New Time:</strong> ${this.selectedSlot.startTime.toLocaleString()} IST</p>
              <p><strong>Timezone:</strong> Indian Standard Time</p>
            `,
            icon: 'success'
          }).then(() => {
            this.router.navigate(['/scheduled-meetings']);
          });
        },
        error: (error) => {
          this.isBooking = false;
          const errorMessage = error.error?.error || 'Failed to reschedule meeting';
          Swal.fire('Error', errorMessage, 'error');
        }
      });
    } else {
      // Book new meeting
      const bookingData = {
        startup_id: this.selectedStartup.id,
        start_time: this.selectedSlot.startTime.toISOString(),
        end_time: this.selectedSlot.endTime.toISOString()
      };
      
      this.bookingService.bookSlot(bookingData).subscribe({
        next: (response) => {
          this.isBooking = false;
          Swal.fire({
            title: 'Meeting Booked!',
            html: `
              <p>Your meeting has been confirmed.</p>
              <p><strong>Time:</strong> ${this.selectedSlot.startTime.toLocaleString()} IST</p>
              <p><strong>Timezone:</strong> Indian Standard Time</p>
              <p><strong>Google Meet:</strong> <a href="${response.meet_link}" target="_blank" class="text-blue-600 underline">Join Meeting</a></p>
            `,
            icon: 'success'
          }).then(() => {
            this.router.navigate(['/scheduled-meetings']);
          });
        },
        error: (error) => {
          this.isBooking = false;
          const errorMessage = error.error?.error || 'Failed to book meeting';
          Swal.fire('Error', errorMessage, 'error');
        }
      });
    }
  }
}