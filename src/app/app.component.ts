import { LocalStorageService } from './shared/local-storage.service';
import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'DIL.Erp.Web.UI';

  @HostListener("window:onbeforeunload", ["$event"])
  clearLocalStorage() {
    LocalStorageService.clear();
  }
}