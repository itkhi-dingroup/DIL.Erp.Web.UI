import { NavigationService } from 'src/app/shared/navigation.service';
import { Component } from '@angular/core';
import { LocalStorageService } from 'src/app/shared/local-storage.service';

@Component({
  selector: 'app-logout',
  templateUrl: './logout.component.html',
  styleUrls: ['./logout.component.css']
})
export class LogoutComponent {
  constructor(private nav: NavigationService) { this.logout(); }
  logout() {
    LocalStorageService.clear();
    this.nav.navigateToLoginForm();
  }
}