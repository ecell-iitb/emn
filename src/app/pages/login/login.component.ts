import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar.component';
import { AuthService } from '../../services/auth.service';
import { FooterComponent } from '../../components/footer.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, NavbarComponent, FooterComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  emailForm: FormGroup;
  passwordForm: FormGroup;
  isStartupLogin = false;
  isLoading = false;
  errorMessage = '';
  currentStep = 1; // 1: email, 2: password/otp, 3: set password
  requiresPasswordSetup = false;
  userEmail = '';
  
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    public router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
    
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
    
    this.passwordForm = this.fb.group({
      password: ['', Validators.required]
    });
  }
  
  toggleLoginType() {
    this.isStartupLogin = !this.isStartupLogin;
    this.errorMessage = '';
    this.currentStep = 1;
    this.userEmail = '';
    this.requiresPasswordSetup = false;
  }
  
  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    
    const email = this.loginForm.get('email')?.value;
    const password = this.loginForm.get('password')?.value;
    
    this.authService.startupLogin(email, password).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.error) {
          this.errorMessage = response.error;
        } else {
          Swal.fire({
            title: 'Login Successful!',
            text: 'Welcome to Eureka!',
            icon: 'success',
            confirmButtonText: 'Continue'
          }).then(() => {
            this.router.navigate(['/dashboard']);
          });
        }
      },
      error: (error) => {
        this.isLoading = false;
        if (error.error?.non_field_errors) {
          this.errorMessage = error.error.non_field_errors[0];
        } else if (error.error?.email) {
          this.errorMessage = error.error.email[0];
        } else if (error.error?.password) {
          this.errorMessage = error.error.password[0];
        } else {
          this.errorMessage = error.error?.message || error.error?.error || 'Login failed. Please check your credentials and try again.';
        }
      }
    });
  }

  checkEmail() {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.userEmail = this.emailForm.get('email')?.value;

    if (this.isStartupLogin) {
      // For startup login, directly go to password step
      this.currentStep = 2;
      this.isLoading = false;
    } else {
      // For mentor login, check email first
      this.authService.checkEmail(this.userEmail).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.error) {
            this.errorMessage = response.error;
          } else {
            this.requiresPasswordSetup = response.requires_password_setup;
            if (this.requiresPasswordSetup) {
              this.currentStep = 3; // Go to set password step
              Swal.fire({
                title: 'First Time Login',
                text: response.message,
                icon: 'info',
              });
            } else {
              this.currentStep = 2; // Go to password step
            }
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error?.email) {
            this.errorMessage = error.error.email[0];
          } else if (error.error?.non_field_errors) {
            this.errorMessage = error.error.non_field_errors[0];
          } else {
            this.errorMessage = error.error?.message || error.error?.error || 'Failed to check email. Please try again.';
          }
        }
      });
    }
  }

  loginWithPassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const password = this.passwordForm.get('password')?.value;

    if (this.isStartupLogin) {
      // Startup login with different endpoint
      this.authService.startupLogin(this.userEmail, password).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.error) {
            this.errorMessage = response.error;
          } else {
            Swal.fire({
              title: 'Login Successful!',
              text: 'Welcome to Eureka!',
              icon: 'success',
              confirmButtonText: 'Continue'
            }).then(() => {
              this.router.navigate(['/dashboard']);
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error?.non_field_errors) {
            this.errorMessage = error.error.non_field_errors[0];
          } else if (error.error?.email) {
            this.errorMessage = error.error.email[0];
          } else if (error.error?.password) {
            this.errorMessage = error.error.password[0];
          } else {
            this.errorMessage = error.error?.message || error.error?.error || 'Login failed. Please try again.';
          }
        }
      });
    } else {
      // Mentor login
      this.authService.login(this.userEmail, password).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.error) {
            this.errorMessage = response.error;
          } else {
            Swal.fire({
              title: 'Login Successful!',
              text: 'Welcome back to EMN',
              icon: 'success',
              confirmButtonText: 'Continue'
            }).then(() => {
              this.router.navigate(['/dashboard']);
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error?.non_field_errors) {
            this.errorMessage = error.error.non_field_errors[0];
          } else if (error.error?.email) {
            this.errorMessage = error.error.email[0];
          } else if (error.error?.password) {
            this.errorMessage = error.error.password[0];
          } else {
            this.errorMessage = error.error?.message || error.error?.error || 'Login failed. Please try again.';
          }
        }
      });
    }
  }

  goBack() {
    this.currentStep = 1;
    this.errorMessage = '';
    this.requiresPasswordSetup = false;
  }
}