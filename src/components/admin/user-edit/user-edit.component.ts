import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProfileFormComponent } from '../../shared/profile-form/profile-form.component';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-user-edit',
  standalone: true,
  imports: [ProfileFormComponent],
  templateUrl: './user-edit.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserEditComponent {
    // Fix: Explicitly type `route` as `ActivatedRoute` to resolve a type inference issue with `inject`.
    private route: ActivatedRoute = inject(ActivatedRoute);
    private userService = inject(UserService);

    // Get user ID from the route parameter
    userId = this.route.snapshot.paramMap.get('id')!;
    
    // Fetch user data to display their name in the title
    user = computed(() => this.userService.getUser(this.userId));
}