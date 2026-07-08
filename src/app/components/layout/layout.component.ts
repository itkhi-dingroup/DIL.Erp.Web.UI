import { LocalStorageService } from '../../shared/local-storage.service';
import { Component } from '@angular/core';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css'],
})
export class LayoutComponent {
  isAdmin: boolean = false;
  loggedInUserFullName: string = '';
  loggedInUserUsername: string = '';
  loggedInCompanyName: string = '';
  loggedInSapDatabaseName: string = '';
  loggedInUserId: string = '';

  constructor() {
    let loginInt = setInterval(() => {
      this.loggedInUserId = LocalStorageService.getUserId();
      if (this.loggedInUserId !== '') {
        clearInterval(loginInt);
        this.isAdmin = this.loggedInUserId === '1'.toString() ? true : false;
      }
      else console.log('loginInt still running.');
    }, 1000);

    let fullNameInt = setInterval(() => {
      this.loggedInUserFullName = LocalStorageService.getUserFullName() as string;
      if (this.loggedInUserFullName !== '')
        clearInterval(fullNameInt);
      else console.log('fullNameInt still running.');
    }, 1000);

    let userNameInt = setInterval(() => {
      this.loggedInUserUsername = LocalStorageService.getUserUsername() as string;
      if (this.loggedInUserUsername !== '')
        clearInterval(userNameInt);
      else console.log('userNameInt still running.');
    }, 500);

    let companyNameInt = setInterval(() => {
      this.loggedInCompanyName = LocalStorageService.getCompanyName() as string;
      if (this.loggedInCompanyName !== '')
        clearInterval(companyNameInt);
      else console.log('companyNameInt still running.');
    }, 2000);

    let sapDbNameInt = setInterval(() => {
      this.loggedInSapDatabaseName = LocalStorageService.getSapDbName() as string;
      if (this.loggedInSapDatabaseName !== '')
        clearInterval(sapDbNameInt);
        else console.log('sapDbNameInt still running.');
      }, 500);
  }
}
