import { ChangeDetectionStrategy, Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../services/user.service';
import { LocationService } from '../../../services/location.service';
import { User, Gender, Profile, UserRole } from '../../../models/user.model';
import { AuthService } from '../../../services/auth.service';
import { FinancialService } from '../../../services/financial.service';
import { FirebaseStorage, ref, uploadString, getDownloadURL } from "firebase/storage";
import { FirebaseService } from '../../../services/firebase.service';

@Component({
  selector: 'app-profile-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './profile-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileFormComponent implements OnInit {
  userId = input.required<string>();

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private locationService = inject(LocationService);
  authService = inject(AuthService);
  private financialService = inject(FinancialService);
  private firebaseService = inject(FirebaseService);

  private storage: FirebaseStorage;

  user = signal<User | undefined>(undefined);
  photoPreview = signal<string | null>(null);
  notification = signal<{ message: string, type: 'success' | 'error' } | null>(null);
  isEditingOfficer = signal(false);
  isAdmin = signal(false);
  isLoading = signal(false);

  states = this.locationService.getStates();
  districts = signal<string[]>([]);
  banks = this.financialService.settings()?.banks || [];
  ranks = this.financialService.settings()?.ranks.filter(r => r.isActive) || [];
  genders = Object.values(Gender);

  profileForm = this.fb.group({ /* ... */ });
  passwordForm = this.fb.group({ /* ... */ });

  constructor() {
    this.storage = this.firebaseService.storage;
  }

  ngOnInit() {
    this.initializeForms();
    this.loadUserData();
    this.setupStateDistrictDependency();
  }

  private initializeForms() {
    this.profileForm = this.fb.group({
      avatarUrl: [''],
      rank: [null as number | null],
      profile: this.fb.group({
        fullName: ['', Validators.required],
        gender: ['', Validators.required],
        dateOfBirth: ['', Validators.required],
        mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        email: ['', [Validators.required, Validators.email]],
        aadhaar: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
        pan: ['', [Validators.required, Validators.pattern('^[A-Z]{5}[0-9]{4}[A-Z]{1}$')]],
        address: this.fb.group({
          fullAddress: ['', Validators.required],
          state: ['', Validators.required],
          district: ['', Validators.required],
          pincode: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]],
        }),
        bankDetails: this.fb.group({
          bankName: ['', Validators.required],
          accountNumber: ['', Validators.required],
          ifscCode: ['', Validators.required],
          branch: ['', Validators.required],
        }),
      })
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordMatchValidator });
  }
  
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');
    return newPassword && confirmPassword && newPassword.value !== confirmPassword.value
      ? { passwordMismatch: true }
      : null;
  }

  private async loadUserData() {
    this.isLoading.set(true);
    const userData = await this.userService.getUser(this.userId());
    this.user.set(userData);

    this.isAdmin.set(this.authService.currentUser()?.role === UserRole.Admin);
    this.isEditingOfficer.set(userData?.role === UserRole.Officer);

    if (userData?.profile) {
      this.profileForm.patchValue({ 
        profile: userData.profile, 
        avatarUrl: userData.avatarUrl,
        rank: this.isEditingOfficer() ? userData.rank : null
      });
      this.photoPreview.set(userData.avatarUrl || null);
      if(userData.profile.address.state) {
        this.districts.set(this.locationService.getDistricts(userData.profile.address.state));
        this.profileForm.get('profile.address.district')?.enable();
      } else {
        this.profileForm.get('profile.address.district')?.disable();
      }
    } else {
        this.profileForm.get('profile.address.district')?.disable();
    }
    
    if (!this.isAdmin()) {
        this.profileForm.get('rank')?.disable();
    }
    this.isLoading.set(false);
  }

  private setupStateDistrictDependency() {
    this.profileForm.get('profile.address.state')?.valueChanges.subscribe(state => {
      if (state) {
        this.districts.set(this.locationService.getDistricts(state));
        this.profileForm.get('profile.address.district')?.enable();
      } else {
        this.districts.set([]);
        this.profileForm.get('profile.address.district')?.disable();
      }
    });
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        this.photoPreview.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  async onSubmit() {
    if (this.profileForm.invalid) {
        this.showNotification('Please fill all required fields correctly.', 'error');
        return;
    }
    
    this.isLoading.set(true);
    let newAvatarUrl = this.user()?.avatarUrl;

    if (this.photoPreview() && this.photoPreview() !== this.user()?.avatarUrl) {
      try {
        const storageRef = ref(this.storage, `profile-pictures/${this.userId()}`);
        const snapshot = await uploadString(storageRef, this.photoPreview()!, 'data_url');
        newAvatarUrl = await getDownloadURL(snapshot.ref);
      } catch (e) {
        this.showNotification('Failed to upload new profile picture.', 'error');
        this.isLoading.set(false);
        return;
      }
    }
    
    const success = await this.userService.updateUserProfile(
        this.userId(), 
        this.profileForm.get('profile')?.value as Profile,
        newAvatarUrl,
        this.profileForm.get('rank')?.value ?? undefined
    );

    if (success) {
        if (this.authService.currentUser()?.uid === this.userId()) {
            const updatedUser = await this.userService.getUser(this.userId());
            if (updatedUser) this.authService.updateCurrentUser(updatedUser);
        }
        this.showNotification('Profile updated successfully!', 'success');
    } else {
        this.showNotification('Failed to update profile.', 'error');
    }
    this.isLoading.set(false);
  }

  async onChangePassword() {
    if (this.passwordForm.invalid) {
      this.showNotification('Please fill all fields for password change correctly.', 'error');
      return;
    }
    this.isLoading.set(true);
    const { currentPassword, newPassword } = this.passwordForm.value;
    const result = await this.authService.changePassword(currentPassword!, newPassword!);
    this.showNotification(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      this.passwordForm.reset();
    }
    this.isLoading.set(false);
  }
  
  private showNotification(message: string, type: 'success' | 'error') {
    this.notification.set({ message, type });
    setTimeout(() => this.notification.set(null), 3000);
  }
}