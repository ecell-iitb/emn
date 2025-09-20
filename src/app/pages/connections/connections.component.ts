import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-connections',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar [forceDarkBg]="true"></app-navbar>
    

    
    <section class="relative bg-white text-black min-h-screen overflow-hidden sharp pt-20">
      <div class="container mx-auto px-4 py-8">
        <div class="max-w-6xl mx-auto">
          <h1 class="text-4xl font-bold mb-8">MY CONNECTIONS</h1>
          
          <div *ngIf="connections.length === 0" class="bg-white border border-black sharp p-8 text-center">
            <p class="text-gray-500 text-lg">No connections yet</p>
            <p class="text-gray-400">Start connecting with mentors and startups!</p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div *ngFor="let connection of connections" 
                 class="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-full">
              
              <!-- Card Header -->
              <div class="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-4 border-b border-gray-200">
                <div class="flex items-center space-x-3 mb-2">
                  <div class="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                    <span class="text-lg font-bold text-gray-600">{{ getInitials(connection.connected_user) }}</span>
                  </div>
                  <div class="flex-1">
                    <h3 class="text-lg font-bold text-gray-900 truncate">{{ getUserName(connection.connected_user) }}</h3>
                    <p class="text-sm text-gray-600 font-medium truncate">{{ getUserRole(connection.connected_user) }}</p>
                  </div>
                  <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-black text-white">
                    Connected
                  </span>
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
                    <p class="text-sm text-gray-900">{{ getUserLocation(connection.connected_user) || 'Not specified' }}</p>
                  </div>
                  
                  <div class="mb-4">
                    <div class="flex items-center mb-2">
                      <svg class="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                      </svg>
                      <p class="text-xs font-semibold text-gray-700">{{ getSectorLabel(connection.connected_user) }}</p>
                    </div>
                    <div class="min-h-[60px]">
                      <div *ngIf="getUserSectors(connection.connected_user).length > 0; else noSectors" class="flex flex-wrap gap-1">
                        <span *ngFor="let sector of getUserSectors(connection.connected_user).slice(0, 3)" 
                           class="inline-block bg-gray-200 rounded-full px-2 py-1 text-xs font-medium text-gray-700">
                          {{ getSectorDisplay(sector) }}
                        </span>
                        <span *ngIf="getUserSectors(connection.connected_user).length > 3" 
                           class="inline-block bg-gray-300 rounded-full px-2 py-1 text-xs font-medium text-gray-600">
                          +{{ getUserSectors(connection.connected_user).length - 3 }}
                        </span>
                      </div>
                      <ng-template #noSectors>
                        <p class="text-sm text-gray-500">No sectors specified</p>
                      </ng-template>
                    </div>
                  </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="flex gap-2 mt-auto">
                  <button (click)="openEmailModal(connection.connected_user)"
                          class="flex-1 bg-white border-2 border-black text-black px-4 py-3 rounded-lg font-semibold hover:bg-black hover:text-white transition-colors flex items-center justify-center">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    SEND EMAIL
                  </button>
                  <button *ngIf="isStartupConnection(connection.connected_user)" 
                          (click)="navigateToBooking(connection.connected_user)"
                          class="flex-1 bg-black text-white px-4 py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    BOOK MEET
                  </button>
                </div>
                
                <p class="text-xs text-gray-400 mt-3 text-center">
                  Connected {{ connection.created_at | date:'MMM d, yyyy' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>







    <app-footer></app-footer>
  `
})
export class ConnectionsComponent implements OnInit {
  connections: any[] = [];
  selectedUser: any = null;
  isLoading = false;
  emailData = {
    subject: '',
    message: '',
    send_copy: false
  };

  constructor(
    private apiService: ApiService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadConnections();
  }

  loadConnections() {
    this.apiService.get('/connections/').subscribe({
      next: (data: any) => {
        console.log('Connections data:', data);
        this.connections = data.connections;
        console.log('First connection user:', this.connections[0]?.connected_user);
      },
      error: (error: any) => {
        Swal.fire('Error!', 'Failed to load connections.', 'error');
      }
    });
  }

  getUserName(user: any): string {
    return user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'User';
  }

  getUserRole(user: any): string {
    return user.organization_name || user.startup_name || 'Startup Founder';
  }

  getUserLocation(user: any): string {
    return `${user.city || ''}, ${user.state || ''}`.replace(/^,\s*|,\s*$/g, '') || '';
  }

  getUserSectors(user: any): string[] {
    const sectors = [];
    if (user.preferred_sector_1) sectors.push(user.preferred_sector_1);
    if (user.preferred_sector_2) sectors.push(user.preferred_sector_2);
    if (user.preferred_sector_3) sectors.push(user.preferred_sector_3);
    if (user.sector_1) sectors.push(user.sector_1);
    if (user.sector_2) sectors.push(user.sector_2);
    if (user.sector_3) sectors.push(user.sector_3);
    return sectors;
  }

  getInitials(user: any): string {
    const firstName = user.first_name || user.full_name?.split(' ')[0] || '';
    const lastName = user.last_name || user.full_name?.split(' ')[1] || '';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  getSectorDisplay(value: string): string {
    const sectors: { [key: string]: string } = {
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
    return sectors[value] || value;
  }

  openEmailModal(user: any) {
    this.selectedUser = user;
    const userName = user.full_name || `${user.first_name} ${user.last_name}`;
    
    Swal.fire({
      title: `Send Email to ${userName}`,
      html: `
        <div class="text-left">
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">Subject</label>
            <input type="text" id="email-subject" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter subject">
          </div>
          <div class="mb-4">
            <label class="block text-sm font-bold mb-2">Message</label>
            <textarea id="email-message" rows="5" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Enter your message"></textarea>
          </div>
          <div class="mb-4">
            <label class="flex items-center">
              <input type="checkbox" id="send-copy" class="mr-2">
              <span class="text-sm font-bold">Send me a copy</span>
            </label>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Send Email',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#000000',
      cancelButtonColor: '#6b7280',
      preConfirm: () => {
        const subject = (document.getElementById('email-subject') as HTMLInputElement).value;
        const message = (document.getElementById('email-message') as HTMLTextAreaElement).value;
        const sendCopy = (document.getElementById('send-copy') as HTMLInputElement).checked;
        
        if (!subject || !message) {
          Swal.showValidationMessage('Please fill in all required fields');
          return false;
        }
        
        return { subject, message, send_copy: sendCopy };
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.emailData = result.value;
        this.sendEmail();
      }
    });
  }

  sendEmail() {
    if (!this.selectedUser || !this.emailData.subject || !this.emailData.message) {
      return;
    }

    this.isLoading = true;
    
    this.apiService.post(`/send-email/${this.selectedUser.user_id}/`, this.emailData).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        Swal.fire('Success!', 'Email sent successfully!', 'success');
      },
      error: (error: any) => {
        this.isLoading = false;
        const message = error.error?.error || 'Failed to send email.';
        Swal.fire('Error!', message, 'error');
      }
    });
  }



  isStartupConnection(user: any): boolean {
    return !user.organization_name;
  }

  getSectorLabel(user: any): string {
    return user.organization_name ? 'Expertise' : 'Sectors';
  }

  navigateToBooking(startup: any) {
    this.router.navigate(['/booking'], {
      queryParams: { startup: JSON.stringify(startup) }
    });
  }


}