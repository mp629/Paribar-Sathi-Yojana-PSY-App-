import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-public-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './public-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicDashboardComponent {
  authService = inject(AuthService);
  currentUser = this.authService.currentUser;
  
  // FIX: The imported MOCK_SERVICES came from an empty file. Replaced with a local definition for dashboard quick links.
  services = [
    { name: 'Services', link: '/public/services', icon: 'grid', description: 'Browse and purchase available products.' },
    { name: 'My Wallet', link: '/public/wallet', icon: 'wallet', description: 'View your wallet balances and transactions.' },
    { name: 'My Orders', link: '/public/orders', icon: 'shopping-bag', description: 'Check the status of your recent orders.' },
    { name: 'PSY Card', link: '/public/psy-card', icon: 'identification', description: 'Access your digital PSY card.' },
  ];

  // For mapping wallet enum to display properties
  walletDetails = [
    { type: 'PSY Wallet', icon: 'wallet', gradient: 'from-pink-500 to-rose-500' },
    { type: 'Subsidy Wallet', icon: 'gift', gradient: 'from-green-500 to-teal-500' },
    { type: 'PF Wallet', icon: 'shield-check', gradient: 'from-blue-500 to-cyan-500' },
    { type: 'PSY Coin Wallet', icon: 'currency-dollar', gradient: 'from-yellow-500 to-orange-500' }
  ];
}
