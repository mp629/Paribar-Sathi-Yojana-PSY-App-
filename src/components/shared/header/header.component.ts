import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { FinancialService } from '../../../services/financial.service';
import { User, UserRole } from '../../../models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  authService = inject(AuthService);
  financialService = inject(FinancialService);

  user = input.required<User | null>();
  title = input<string>('Dashboard');

  isOfficer = computed(() => this.user()?.role === UserRole.Officer);

  rankName = computed(() => {
    const u = this.user();
    if (!u || u.role !== UserRole.Officer || !u.rank) {
      return '';
    }
    const rankInfo = this.financialService.settings().ranks.find(r => r.rankNumber === u.rank);
    return rankInfo ? rankInfo.name : `Rank ${u.rank}`;
  });

  logout() {
    this.authService.logout();
  }
}