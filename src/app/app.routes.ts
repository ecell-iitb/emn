import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { SiteSettingsService } from './services/site-settings.service';
import { authGuard } from './guards/auth.guard';
import { mentorGuard } from './guards/mentor.guard';
import { startupGuard } from './guards/startup.guard';
import { dashboardGuard } from './guards/dashboard.guard';

const canActivateRegistration = () => {
  const siteSettings = inject(SiteSettingsService);
  return siteSettings.isMentorRegistrationEnabled;
};

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent)
  },
  // {
  //   path: 'become-mentor',
  //   loadComponent: () => import('./pages/become-mentor/become-mentor.component').then(m => m.BecomeMentorComponent)
  // },
  // {
  //   path: 'get-mentor',
  //   loadComponent: () => import('./pages/get-mentor/get-mentor.component').then(m => m.GetMentorComponent)
  // },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  // {
  //   path: 'mentor-registration',
  //   loadComponent: () => import('./pages/mentor-registration/mentor-registration.component').then(m => m.MentorRegistrationComponent),
  //   canActivate: [canActivateRegistration]
  // },
  {
    path: 'eurekapastwinner',
    loadComponent: () => import('./pages/eureka/eureka.component').then(m => m.EurekaComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./pages/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard, dashboardGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authGuard]
  },
  {
    path: 'connections',
    loadComponent: () => import('./pages/connections/connections.component').then(m => m.ConnectionsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'availability',
    loadComponent: () => import('./pages/availability/availability.component').then(m => m.AvailabilityComponent),
    canActivate: [startupGuard]
  },
  {
    path: 'booking',
    loadComponent: () => import('./pages/booking/booking.component').then(m => m.BookingComponent),
    canActivate: [mentorGuard]
  },
  {
    path: 'scheduled-meetings',
    loadComponent: () => import('./pages/scheduled-meetings/scheduled-meetings.component').then(m => m.ScheduledMeetingsComponent),
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
