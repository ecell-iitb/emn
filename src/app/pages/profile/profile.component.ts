import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../components/navbar.component';
import { FooterComponent } from '../../components/footer.component';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavbarComponent, FooterComponent],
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
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
              </div>
              <h2 class="text-3xl font-bold">{{ isStartup ? 'Startup Profile' : 'Mentor Profile' }}</h2>
              <p class="text-gray-300 mt-2">Manage your profile information</p>
            </div>
          </div>

          <!-- Edit Controls -->
          <div class="px-8 pt-6 flex justify-end">
            <div class="flex gap-3">
              <button 
                *ngIf="!isEditing" 
                (click)="toggleEdit()" 
                class="bg-black text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02]"
              >
                Edit Profile
              </button>
              <div *ngIf="isEditing" class="flex gap-2">
                <button 
                  (click)="saveProfile()" 
                  class="bg-black text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02]"
                  [disabled]="isLoading"
                >
                  <span *ngIf="isLoading" class="flex items-center justify-center">
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </span>
                  <span *ngIf="!isLoading">Save</span>
                </button>
                <button 
                  (click)="cancelEdit()" 
                  class="text-gray-600 hover:text-gray-800 focus:outline-none transition-colors font-medium flex items-center py-3 px-6"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>

          <div class="p-8" *ngIf="profileData">
            <!-- Profile Image Section -->
            <div *ngIf="!isStartup" class="mb-8 text-center">
              <div class="relative inline-block">
                <img 
                  [src]="profileImageUrl || '/assets/default-avatar.svg'" 
                  alt="Profile Image"
                  class="w-32 h-32 rounded-full border-4 border-gray-200 object-cover"
                />
                <div *ngIf="isEditing" class="absolute -bottom-1 -right-1">
                  <label class="bg-black text-white p-2 rounded-full cursor-pointer hover:bg-gray-800 transition-colors shadow-lg border-2 border-white flex items-center justify-center w-10 h-10">
                    <input type="file" (change)="onImageSelected($event)" accept="image/*" class="hidden" />
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"></path>
                    </svg>
                  </label>
                </div>
              </div>
              <p class="text-sm text-gray-600 mt-2">{{ profileData.full_name }}</p>
            </div>

            <form [formGroup]="profileForm">
              <div class="space-y-8">
                <!-- Basic Information -->
                <div>
                  <h3 class="text-2xl font-bold mb-6 text-gray-900">Basic Information</h3>
                    
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Full Name <span class="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      formControlName="full_name"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Email Address</label>
                    <input 
                      type="email" 
                      formControlName="email"
                      readonly
                      class="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed"
                    />
                  </div>

                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Phone Number <span class="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      formControlName="phone_number"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div *ngIf="!isStartup" class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Organization</label>
                    <input 
                      type="text" 
                      formControlName="organization_name"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="Enter organization name"
                    />
                  </div>

                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">State <span class="text-red-500">*</span></label>
                    <select 
                      *ngIf="isEditing"
                      formControlName="state"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                    >
                      <option value="">Select State</option>
                      <option *ngFor="let state of states" [value]="state">{{ state }}</option>
                    </select>
                    <input 
                      *ngIf="!isEditing"
                      type="text" 
                      [value]="profileData.state || 'Not specified'"
                      readonly
                      class="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed"
                    />
                  </div>

                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">City <span class="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      formControlName="city"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="Enter your city"
                    />
                  </div>

                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">LinkedIn URL</label>
                    <input 
                      type="url" 
                      formControlName="linkedin_url"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="https://www.linkedin.com/in/yourprofile"
                    />
                  </div>

                  <div *ngIf="!isStartup" class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Reference</label>
                    <input 
                      type="text" 
                      formControlName="reference"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="How did you hear about us?"
                    />
                  </div>
                </div>

                <!-- Mentor-specific fields -->
                <div *ngIf="!isStartup">
                  <h3 class="text-2xl font-bold mb-6 text-gray-900">Mentorship Details</h3>
                    
                  <!-- Stakeholder Types -->
                  <!-- <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Stakeholder Types</label>
                    <div class="space-y-3" *ngIf="isEditing">
                      <div *ngFor="let type of availableStakeholderTypes">
                        <label class="inline-flex items-center">
                          <input 
                            type="checkbox" 
                            [checked]="isStakeholderTypeSelected(type.value)"
                            (change)="onStakeholderTypeChange(type.value, $event)"
                            class="form-checkbox h-5 w-5 text-black border-gray-300 rounded focus:ring-black"
                          />
                          <span class="ml-3 text-gray-700">{{ type.label }}</span>
                        </label>
                      </div>
                      <div *ngIf="isStakeholderTypeSelected('other')" class="mt-2">
                        <input 
                          type="text" 
                          formControlName="other_stakeholder_type"
                          placeholder="Please specify"
                          class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                        />
                      </div>
                    </div>
                    <div *ngIf="!isEditing" class="flex flex-wrap gap-2">
                      <span *ngFor="let type of stakeholderTypes" class="inline-block bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full">
                        {{ getStakeholderLabel(type) }}
                      </span>
                      <span *ngIf="profileData.other_stakeholder_type" class="inline-block bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full">
                        {{ profileData.other_stakeholder_type }}
                      </span>
                    </div>
                  </div> -->

                  <!-- Association Interest -->
                  <!-- <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Association Interest</label>
                    <div class="space-y-3" *ngIf="isEditing">
                      <div *ngFor="let option of [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }, { value: 'maybe', label: 'Maybe' }, { value: 'already_associated', label: 'Already Associated with Eureka! 2024' }]">
                        <label class="inline-flex items-center">
                          <input
                            type="radio"
                            formControlName="association_interest"
                            [value]="option.value"
                            name="association_interest"
                            class="form-radio h-5 w-5 text-black border-gray-300 focus:ring-black"
                          />
                          <span class="ml-3 text-gray-700">{{ option.label }}</span>
                        </label>
                      </div>
                    </div>
                    <div *ngIf="!isEditing" class="text-gray-700">
                      {{ getAssociationInterestDisplay(profileData.association_interest) || 'Not specified' }}
                    </div>
                  </div> -->

                  <!-- Networking Cities -->
                  <!-- <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Networking Cities</label>
                    <div class="space-y-3" *ngIf="isEditing">
                      <div *ngFor="let city of availableCities">
                        <label class="inline-flex items-center">
                          <input 
                            type="checkbox" 
                            [checked]="isNetworkingCitySelected(city.value)"
                            (change)="onNetworkingCityChange(city.value, $event)"
                            class="form-checkbox h-5 w-5 text-black border-gray-300 rounded focus:ring-black"
                          />
                          <span class="ml-3 text-gray-700">{{ city.label }}</span>
                        </label>
                      </div>
                      <div *ngIf="isNetworkingCitySelected('other')" class="mt-2">
                        <input 
                          type="text" 
                          formControlName="other_networking_city"
                          placeholder="Please specify city"
                          class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                        />
                      </div>
                    </div>
                    <div *ngIf="!isEditing" class="flex flex-wrap gap-2">
                      <span *ngFor="let city of networkingCities" class="inline-block bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full">
                        {{ getCityLabel(city) }}
                      </span>
                      <span *ngIf="profileData.other_networking_city" class="inline-block bg-gray-100 text-gray-800 text-sm px-3 py-1 rounded-full">
                        {{ profileData.other_networking_city }}
                      </span>
                    </div>
                  </div> -->

                  <!-- Preferred Sectors -->
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Preferred Sectors</label>
                    <div class="space-y-4">
                      <div>
                        <label class="block text-gray-600 text-xs mb-1">Primary Sector</label>
                        <select 
                          *ngIf="isEditing"
                          formControlName="preferred_sector_1"
                          class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                        >
                          <option value="">Select Sector</option>
                          <option *ngFor="let sector of sectors" [value]="sector.value">{{ sector.label }}</option>
                        </select>
                        <input 
                          *ngIf="!isEditing"
                          type="text" 
                          [value]="getSectorDisplay(profileData.preferred_sector_1) || 'Not specified'"
                          readonly
                          class="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label class="block text-gray-600 text-xs mb-1">Secondary Sector</label>
                        <select 
                          *ngIf="isEditing"
                          formControlName="preferred_sector_2"
                          class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                        >
                          <option value="">Select Sector</option>
                          <option *ngFor="let sector of sectors" [value]="sector.value">{{ sector.label }}</option>
                        </select>
                        <input 
                          *ngIf="!isEditing"
                          type="text" 
                          [value]="getSectorDisplay(profileData.preferred_sector_2) || 'Not specified'"
                          readonly
                          class="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label class="block text-gray-600 text-xs mb-1">Tertiary Sector</label>
                        <select 
                          *ngIf="isEditing"
                          formControlName="preferred_sector_3"
                          class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                        >
                          <option value="">Select Sector</option>
                          <option *ngFor="let sector of sectors" [value]="sector.value">{{ sector.label }}</option>
                        </select>
                        <input 
                          *ngIf="!isEditing"
                          type="text" 
                          [value]="getSectorDisplay(profileData.preferred_sector_3) || 'Not specified'"
                          readonly
                          class="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Mentorship Preferences -->
                  <!-- <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Mentorship Preferences</label>
                    <div class="space-y-3">
                      <div class="space-y-3" *ngIf="isEditing">
                        <div>
                          <label class="block text-gray-600 text-sm mb-2">Willing to mentor any sector?</label>
                          <div class="space-y-3">
                            <label class="inline-flex items-center">
                              <input
                                type="radio"
                                formControlName="mentor_any_sector"
                                [value]="true"
                                name="mentor_any_sector"
                                class="form-radio h-5 w-5 text-black border-gray-300 focus:ring-black"
                              />
                              <span class="ml-3 text-gray-700">Yes</span>
                            </label>
                            <label class="inline-flex items-center">
                              <input
                                type="radio"
                                formControlName="mentor_any_sector"
                                [value]="false"
                                name="mentor_any_sector"
                                class="form-radio h-5 w-5 text-black border-gray-300 focus:ring-black"
                              />
                              <span class="ml-3 text-gray-700">No</span>
                            </label>
                          </div>
                        </div>
                        <div>
                          <label class="block text-gray-600 text-sm mb-2">Join mentorship portal?</label>
                          <div class="space-y-3">
                            <label class="inline-flex items-center">
                              <input
                                type="radio"
                                formControlName="join_mentorship_portal"
                                [value]="true"
                                name="join_mentorship_portal"
                                class="form-radio h-5 w-5 text-black border-gray-300 focus:ring-black"
                              />
                              <span class="ml-3 text-gray-700">Yes</span>
                            </label>
                            <label class="inline-flex items-center">
                              <input
                                type="radio"
                                formControlName="join_mentorship_portal"
                                [value]="false"
                                name="join_mentorship_portal"
                                class="form-radio h-5 w-5 text-black border-gray-300 focus:ring-black"
                              />
                              <span class="ml-3 text-gray-700">No</span>
                            </label>
                          </div>
                        </div>
                      </div>
                      <div *ngIf="!isEditing" class="space-y-2">
                        <div class="text-gray-700">
                          <span class="font-medium">Willing to mentor any sector:</span> {{ profileData.mentor_any_sector ? 'Yes' : 'No' }}
                        </div>
                        <div class="text-gray-700">
                          <span class="font-medium">Join mentorship portal:</span> {{ profileData.join_mentorship_portal ? 'Yes' : 'No' }}
                        </div>
                      </div>
                    </div>
                  </div> -->
                </div>

                <!-- Startup-specific fields -->
                <div *ngIf="isStartup">
                  <h3 class="text-2xl font-bold mb-6 text-gray-900">Startup Details</h3>
                    
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Company Name <span class="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      formControlName="company_name"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="Enter company name"
                    />
                  </div>
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Industry <span class="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      formControlName="industry"
                      [readonly]="!isEditing"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                      [class.opacity-50]="!isEditing"
                      placeholder="Enter industry"
                    />
                  </div>
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Stage <span class="text-red-500">*</span></label>
                    <select 
                      *ngIf="isEditing"
                      formControlName="stage"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                    >
                      <option value="idea">Idea Stage</option>
                      <option value="mvp">MVP</option>
                      <option value="early">Early Stage</option>
                      <option value="growth">Growth Stage</option>
                      <option value="scale">Scale Stage</option>
                    </select>
                    <input 
                      *ngIf="!isEditing"
                      type="text" 
                      [value]="getStageDisplay(profileData.stage) || 'Not specified'"
                      readonly
                      class="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-semibold mb-3">Company Description</label>
                    <textarea 
                      formControlName="description"
                      [readonly]="!isEditing"
                      rows="4"
                      class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all resize-none"
                      [class.opacity-50]="!isEditing"
                      placeholder="Describe your startup, mission, and what you're looking for in a mentor..."
                    ></textarea>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div class="p-8 text-center" *ngIf="!profileData && !isLoading">
            <p class="text-xl text-gray-600">Failed to load profile data</p>
          </div>

          <div class="p-8 text-center" *ngIf="isLoading">
            <div class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-3 h-8 w-8 text-gray-600" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span class="text-xl text-gray-600">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <app-footer></app-footer>
  `
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  profileData: any = null;
  isEditing = false;
  isLoading = false;
  isConnectingCalendar = false;
  isGoogleCalendarConnected = false;
  stakeholderTypes: string[] = [];
  networkingCities: string[] = [];
  isStartup = false;
  profileImageUrl: string | null = null;
  selectedImageFile: File | null = null;

  // Dropdown options
  states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
    'Lakshadweep', 'Puducherry'
  ];

  availableStakeholderTypes = [
    { value: 'angel_investor', label: 'Angel Investor' },
    { value: 'startup_mentor', label: 'Startup Mentor' },
    { value: 'vc', label: 'VC' },
    { value: 'other', label: 'Other' }
  ];

  availableCities = [
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'delhi', label: 'Delhi' },
    { value: 'bengaluru', label: 'Bengaluru' },
    { value: 'ahmedabad', label: 'Ahmedabad' },
    { value: 'hyderabad', label: 'Hyderabad' },
    { value: 'pune', label: 'Pune' },
    { value: 'other', label: 'Other' }
  ];

  sectors = [
    { value: 'blockchain', label: 'Blockchain / Deep Learning / Web3' },
    { value: 'fmcg', label: 'FMCG' },
    { value: 'saas', label: 'SaaS' },
    { value: 'foodtech', label: 'FoodTech' },
    { value: 'edutech', label: 'EduTech' },
    { value: 'fintech', label: 'FinTech' },
    { value: 'biotech', label: 'BioTech' },
    { value: 'ecommerce', label: 'E-Commerce' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'agriculture', label: 'Agriculture' },
    { value: 'iot', label: 'IoT' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'greentech', label: 'GreenTech and Renewable Technology' },
    { value: 'it', label: 'IT' },
    { value: 'wearable', label: 'Wearable Tech' },
    { value: 'chemical', label: 'Chemical' },
    { value: 'bigdata', label: 'Big Data and Analysis' },
    { value: 'social', label: 'Social Startups' },
    { value: 'logistics', label: 'Logistics & Supply Chain' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private bookingService: BookingService
  ) {
    this.profileForm = this.fb.group({
      full_name: ['', Validators.required],
      email: [''],
      phone_number: ['', Validators.required],
      organization_name: [''],
      state: [''],
      city: [''],
      linkedin_url: [''],
      reference: [''],
      stakeholder_types: [[]],
      other_stakeholder_type: [''],
      association_interest: [''],
      networking_cities: [[]],
      other_networking_city: [''],
      preferred_sector_1: [''],
      preferred_sector_2: [''],
      preferred_sector_3: [''],
      mentor_any_sector: [false],
      join_mentorship_portal: [false],
      company_name: [''],
      industry: [''],
      stage: ['idea'],
      description: ['']
    });
  }

  ngOnInit() {
    this.loadProfile();
    this.checkGoogleCalendarStatus();
  }

  loadProfile() {
    this.isLoading = true;
    this.authService.getProfile().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.error) {
          Swal.fire({
            title: 'Error',
            text: response.error,
            icon: 'error',
            background: '#333',
            color: '#fff'
          });
        } else {
          this.profileData = response;
          this.stakeholderTypes = response.stakeholder_types || [];
          this.networkingCities = response.networking_cities || [];
          this.isStartup = response.user_type === 'startup';
          this.profileImageUrl = response.profile_image || null;
          this.profileForm.patchValue(response);
        }
      },
      error: () => {
        this.isLoading = false;
        Swal.fire({
          title: 'Error',
          text: 'Failed to load profile',
          icon: 'error',
          background: '#333',
          color: '#fff'
        });
      }
    });
  }

  toggleEdit() {
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    this.profileForm.patchValue(this.profileData);
    this.stakeholderTypes = this.profileData.stakeholder_types || [];
    this.networkingCities = this.profileData.networking_cities || [];
    this.profileImageUrl = this.profileData.profile_image || null;
    this.selectedImageFile = null;
  }

  saveProfile() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const formData = new FormData();
    
    // Add all form fields to FormData
    Object.keys(this.profileForm.value).forEach(key => {
      const value = this.profileForm.value[key];
      if (key === 'stakeholder_types') {
        formData.append(key, JSON.stringify(this.stakeholderTypes));
      } else if (key === 'networking_cities') {
        formData.append(key, JSON.stringify(this.networkingCities));
      } else if (key === 'mentor_any_sector' || key === 'join_mentorship_portal') {
        formData.append(key, value === true || value === 'true' ? 'true' : 'false');
      } else if (value !== null && value !== undefined && value !== '') {
        formData.append(key, value);
      }
    });

    // Add profile image if selected
    if (this.selectedImageFile) {
      formData.append('profile_image', this.selectedImageFile);
    }
    
    this.authService.updateProfile(formData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.error) {
          Swal.fire({
            title: 'Error',
            text: response.error,
            icon: 'error',
            background: '#333',
            color: '#fff'
          });
        } else {
          this.profileData = response;
          this.stakeholderTypes = response.stakeholder_types || [];
          this.networkingCities = response.networking_cities || [];
          this.profileImageUrl = response.profile_image || null;
          this.selectedImageFile = null;
          this.isEditing = false;
          Swal.fire({
            title: 'Success',
            text: 'Profile updated successfully',
            icon: 'success',
            background: '#333',
            color: '#fff'
          });
        }
      },
      error: () => {
        this.isLoading = false;
        Swal.fire({
          title: 'Error',
          text: 'Failed to update profile',
          icon: 'error',
          background: '#333',
          color: '#fff'
        });
      }
    });
  }

  getStakeholderLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'angel_investor': 'Angel Investor',
      'startup_mentor': 'Startup Mentor',
      'vc': 'VC',
      'other': 'Other'
    };
    return labels[type] || type;
  }

  getCityLabel(city: string): string {
    const cityObj = this.availableCities.find(c => c.value === city);
    return cityObj ? cityObj.label : city;
  }

  getAssociationInterestDisplay(value: string): string {
    const options: { [key: string]: string } = {
      'yes': 'Yes',
      'no': 'No', 
      'maybe': 'Maybe',
      'already_associated': 'Already Associated with Eureka! 2024'
    };
    return options[value] || value;
  }

  getSectorDisplay(value: string): string {
    const sector = this.sectors.find(s => s.value === value);
    return sector ? sector.label : value;
  }

  getStageDisplay(value: string): string {
    const stages: { [key: string]: string } = {
      'idea': 'Idea Stage',
      'mvp': 'MVP',
      'early': 'Early Stage', 
      'growth': 'Growth Stage',
      'scale': 'Scale Stage'
    };
    return stages[value] || value;
  }

  isStakeholderTypeSelected(type: string): boolean {
    return this.stakeholderTypes.includes(type);
  }

  isNetworkingCitySelected(city: string): boolean {
    return this.networkingCities.includes(city);
  }

  onStakeholderTypeChange(type: string, event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const currentTypes = [...this.stakeholderTypes];
    
    if (checkbox.checked) {
      if (!currentTypes.includes(type)) {
        currentTypes.push(type);
      }
    } else {
      const index = currentTypes.indexOf(type);
      if (index > -1) {
        currentTypes.splice(index, 1);
      }
    }
    
    this.stakeholderTypes = currentTypes;
    this.profileForm.get('stakeholder_types')?.setValue(currentTypes);
  }

  onNetworkingCityChange(city: string, event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const currentCities = [...this.networkingCities];
    
    if (checkbox.checked) {
      if (!currentCities.includes(city)) {
        currentCities.push(city);
      }
    } else {
      const index = currentCities.indexOf(city);
      if (index > -1) {
        currentCities.splice(index, 1);
      }
    }
    
    this.networkingCities = currentCities;
    this.profileForm.get('networking_cities')?.setValue(currentCities);
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        Swal.fire({
          title: 'Error',
          text: 'File size should not exceed 10MB',
          icon: 'error',
          background: '#333',
          color: '#fff'
        });
        return;
      }
      
      this.selectedImageFile = file;
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profileImageUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  checkGoogleCalendarStatus() {
    this.bookingService.checkGoogleCalendarStatus().subscribe({
      next: (response) => {
        this.isGoogleCalendarConnected = response.connected;
      },
      error: (error) => {
        this.isGoogleCalendarConnected = false;
      }
    });
  }

  connectGoogleCalendar() {
    this.isConnectingCalendar = true;
    
    this.bookingService.connectGoogleCalendar().subscribe({
      next: (response) => {
        this.isConnectingCalendar = false;
        if (response.auth_url) {
          window.open(response.auth_url, '_blank', 'width=500,height=600');
          
          Swal.fire({
            title: 'Google Calendar',
            text: 'Please complete the authorization in the popup window',
            icon: 'info',
            background: '#333',
            color: '#fff'
          });
          
          // Check status after a delay
          setTimeout(() => this.checkGoogleCalendarStatus(), 3000);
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

  disconnectGoogleCalendar() {
    Swal.fire({
      title: 'Disconnect Google Calendar?',
      text: 'This will remove your Google Calendar integration',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Disconnect',
      background: '#333',
      color: '#fff'
    }).then((result) => {
      if (result.isConfirmed) {
        this.isGoogleCalendarConnected = false;
        Swal.fire({
          title: 'Disconnected',
          text: 'Google Calendar has been disconnected',
          icon: 'success',
          background: '#333',
          color: '#fff'
        });
      }
    });
  }
}