import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ProfileFormComponent } from '../../shared/profile-form/profile-form.component';
import { AuthService } from '../../../services/auth.service';
import { IdCardComponent } from '../id-card/id-card.component';
import { FinancialService } from '../../../services/financial.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-officer-profile',
  standalone: true,
  imports: [ProfileFormComponent, IdCardComponent],
  templateUrl: './officer-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficerProfileComponent {
    authService = inject(AuthService);
    financialService = inject(FinancialService);
    
    currentUser = this.authService.currentUser;
    
    // Pass the current officer's ID to the form component
    currentUserId = computed(() => this.currentUser()?.id);

    rankName = computed(() => {
        const u = this.currentUser();
        if (!u || !u.rank) {
            return '';
        }
        const rankInfo = this.financialService.settings().ranks.find(r => r.rankNumber === u.rank);
        return rankInfo ? rankInfo.name : `Rank ${u.rank}`;
    });
}