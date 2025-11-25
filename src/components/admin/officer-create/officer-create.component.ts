import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../services/user.service';
import { FinancialService } from '../../../services/financial.service';
import { User, UserRole } from '../../../models/user.model';
import { LocationService } from '../../../services/location.service';

@Component({
  selector: 'app-officer-create',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './officer-create.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficerCreateComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private financialService = inject(FinancialService);
  private locationService = inject(LocationService);
  private router: Router = inject(Router);

  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);
  isLoading = signal(false);

  // Data for dropdowns
  ranks = this.financialService.settings()?.ranks.filter(r => r.isActive) || [];
  officers = this.userService.allUsers().filter(u => u.role === UserRole.Officer);
  states = this.locationService.getStates();

  officerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    state: ['', Validators.required],
    rank: [null as number | null, Validators.required],
    parentId: [null as string | null], // Upline officer, can be null
  });
  
  async onSubmit() {
    if (this.officerForm.invalid) {
      this.showNotification('Please fill all required fields correctly.', 'error');
      this.officerForm.markAllAsTouched();
      return;
    }
    
    this.isLoading.set(true);
    const formData = this.officerForm.value;
    
    const result = await this.userService.createOfficer({
        name: formData.name!,
        email: formData.email!,
        password: formData.password!,
        state: formData.state!,
        rank: formData.rank!,
        parentId: formData.parentId || null
    });
    
    this.showNotification(result.message, result.success ? 'success' : 'error');
    this.isLoading.set(false);

    if (result.success) {
        this.officerForm.reset();
        setTimeout(() => this.router.navigate(['/admin/dashboard']), 2000);
    }
  }

  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}
