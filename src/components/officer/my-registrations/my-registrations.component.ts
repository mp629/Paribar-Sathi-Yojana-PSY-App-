import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';
import { User, UserStatus } from '../../../models/user.model';

@Component({
  selector: 'app-my-registrations',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-registrations.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyRegistrationsComponent {
  private userService = inject(UserService);
  private authService = inject(AuthService);

  officerId = this.authService.currentUser()!.id;

  registeredUsers = computed(() => {
    return this.userService.getRegisteredPublicUsers(this.officerId);
  });
  
  getStatusColor(status: UserStatus | undefined): string {
    switch (status) {
      case UserStatus.Active:
        return 'bg-green-100 text-green-800';
      case UserStatus.Pending:
        return 'bg-yellow-100 text-yellow-800';
      case UserStatus.Rejected:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}
