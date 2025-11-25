import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { UserService } from '../../../services/user.service';
import { FinancialService } from '../../../services/financial.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-my-team',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-team.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyTeamComponent {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private financialService = inject(FinancialService);

  currentOfficerId = this.authService.currentUser()!.id;
  
  teamMembers = computed(() => {
    return this.userService.getSubordinates(this.currentOfficerId);
  });

  getRankName(rankNumber: number | undefined): string {
    if (!rankNumber) return 'N/A';
    const rank = this.financialService.settings().ranks.find(r => r.rankNumber === rankNumber);
    return rank ? rank.name : `Rank ${rankNumber}`;
  }
}
