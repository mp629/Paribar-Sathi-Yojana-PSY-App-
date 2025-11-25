import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../services/user.service';
import { LocationService } from '../../../services/location.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-public-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './public-register.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicRegisterComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private locationService = inject(LocationService);
  private authService = inject(AuthService);
  private router: Router = inject(Router);

  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);
  isLoading = signal(false);
  states = this.locationService.getStates();

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    state: ['', Validators.required],
  });
  
  async onSubmit() {
    if (this.registerForm.invalid) {
      this.showNotification('Please fill all required fields correctly.', 'error');
      this.registerForm.markAllAsTouched();
      return;
    }
    
    const officerId = this.authService.currentUser()?.id;
    if (!officerId) {
       this.showNotification('Could not identify the registering officer. Please log in again.', 'error');
       return;
    }

    this.isLoading.set(true);
    const formData = this.registerForm.value;
    const result = await this.userService.registerPublicUser({
        name: formData.name!,
        email: formData.email!,
        password: formData.password!,
        state: formData.state!,
        officerId: officerId,
    });
    
    this.showNotification(result.message, result.success ? 'success' : 'error');
    this.isLoading.set(false);

    if (result.success) {
        this.registerForm.reset();
        setTimeout(() => this.router.navigate(['/officer/dashboard']), 2000);
    }
  }

  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}
