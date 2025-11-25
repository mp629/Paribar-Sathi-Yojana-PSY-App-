import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { UserRole } from '../../../models/user.model';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavComponent {
  authService = inject(AuthService);
  currentUser = this.authService.currentUser;

  navItems = computed(() => {
    const role = this.currentUser()?.role;

    if (role === UserRole.Officer) {
      return [
        { name: 'Home', link: '/officer/dashboard', icon: 'home' },
        { name: 'Tasks', link: '/officer/dashboard', icon: 'clipboard-list' },
        { name: 'Wallet', link: '/officer/dashboard', icon: 'wallet' },
        { name: 'History', link: '/officer/dashboard', icon: 'clock' },
        { name: 'Profile', link: '/officer/profile', icon: 'user' },
      ];
    }
    
    // Default to Public user
    return [
      { name: 'Home', link: '/public/dashboard', icon: 'home' },
      { name: 'Services', link: '/public/services', icon: 'grid' },
      { name: 'Wallet', link: '/public/wallet', icon: 'wallet' },
      { name: 'My Orders', link: '/public/orders', icon: 'clock' }, 
      { name: 'Profile', link: '/public/profile', icon: 'user' },
    ];
  });
}