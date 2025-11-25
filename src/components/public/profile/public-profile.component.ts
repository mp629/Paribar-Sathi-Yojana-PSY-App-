import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ProfileFormComponent } from '../../shared/profile-form/profile-form.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-public-profile',
  standalone: true,
  imports: [ProfileFormComponent],
  templateUrl: './public-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicProfileComponent {
    authService = inject(AuthService);
    
    // Pass the current user's ID to the form component
    currentUserId = computed(() => this.authService.currentUser()?.id);
}
