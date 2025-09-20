import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavbarComponent } from '../../components/navbar.component';
import { AuthService } from '../../services/auth.service';
import { FooterComponent } from '../../components/footer.component';
import { OtpInputComponent } from '../../components/otp-input.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, NavbarComponent, FooterComponent, OtpInputComponent],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  email = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.resetForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6)]],
      new_password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  ngOnInit() {
    this.email = this.route.snapshot.queryParams['email'] || '';
    if (!this.email) {
      this.router.navigate(['/forgot-password']);
    }
  }

  onOtpChange(otp: string) {
    this.resetForm.get('otp')?.setValue(otp);
    this.resetForm.get('otp')?.markAsTouched();
  }

  private autoLoginAfterPasswordSet(password: string) {
    this.authService.login(this.email, password).subscribe({
      next: (loginResponse) => {
        if (loginResponse.error) {
          // If auto-login fails, show success message and redirect to login
          Swal.fire({
            title: 'Password Set Successfully!',
            text: 'Please login with your new password.',
            icon: 'success',
            confirmButtonText: 'Go to Login'
          }).then(() => {
            this.router.navigate(['/login']);
          });
        } else {
          // Auto-login successful
          Swal.fire({
            title: 'Welcome!',
            text: 'Password set successfully! You are now logged in.',
            icon: 'success',
            confirmButtonText: 'Continue'
          }).then(() => {
            this.router.navigate(['/dashboard']);
          });
        }
      },
      error: () => {
        // If auto-login fails, show success message and redirect to login
        Swal.fire({
          title: 'Password Set Successfully!',
          text: 'Please login with your new password.',
          icon: 'success',
          confirmButtonText: 'Go to Login'
        }).then(() => {
          this.router.navigate(['/login']);
        });
      }
    });
  }

  onSubmit() {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const otp = this.resetForm.get('otp')?.value;
    const password = this.resetForm.get('new_password')?.value;

    // Check if this is for setting password (first time) or resetting
    const isFirstTime = this.route.snapshot.queryParams['firstTime'] === 'true';
    const apiCall = isFirstTime ? 
      this.authService.setPassword(this.email, otp, password) :
      this.authService.resetPassword(this.email, otp, password);

    apiCall.subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.error) {
          this.errorMessage = response.error;
        } else {
          if (isFirstTime) {
            // Auto-login after first-time password setup
            this.autoLoginAfterPasswordSet(password);
          } else {
            Swal.fire({
              title: 'Success!',
              text: 'Password reset successfully!',
              icon: 'success',
              confirmButtonText: 'Go to Login'
            }).then(() => {
              this.router.navigate(['/login']);
            });
          }
        }
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to process request. Please try again.';
      }
    });
  }
}