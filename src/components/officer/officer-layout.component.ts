import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../shared/header/header.component';
import { AuthService } from '../../services/auth.service';
import { BottomNavComponent } from '../shared/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-officer-layout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, BottomNavComponent],
  templateUrl: './officer-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficerLayoutComponent {
  authService = inject(AuthService);
  currentUser = this.authService.currentUser;
}
