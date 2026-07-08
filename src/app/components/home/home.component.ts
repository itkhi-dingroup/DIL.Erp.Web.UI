import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  constructor() { }

  // async ngOnInit() {
    //   let user = new UserLogic().getUserByUsername(LocalStorageService.getUserUsername()!);
    //   let userInterval = setInterval(() => {
    //     if (user !== null) {
    //       clearInterval(userInterval);
    //       LocalStorageService.storeUserFullName(user.firstName + " " + user.lastName);
    //     }
    //     else {
    //       console.log(user);
    //       console.log(TokenService.getToken());
    //     }
    //   }, 1000);
  // }
}
