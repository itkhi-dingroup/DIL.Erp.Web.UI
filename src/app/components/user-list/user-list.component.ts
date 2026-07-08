import { IRole, IUser, IUserRole } from 'src/app/shared/erp-models';
import { Component } from '@angular/core';
import { RoleLogic, UserLogic, UserRoleLogic } from 'src/app/common/BizLogics';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent {
  users: IUser[] = [];
  roles: IRole[] = [];

  roleLogic;
  userRoleLogic;
  userLogic;

  constructor() {
    this.roleLogic = new RoleLogic();
    this.userRoleLogic = new UserRoleLogic();
    this.userLogic = new UserLogic();
   }

  ngOnInit() {
    this.LoadUsers();
  }

  async LoadUsers() {
    let users = await this.userLogic.getAllUsers();
    let userList = setInterval(() => {
      if (users.length == 0)
        this.LoadUsers();
      else {
        this.users = users;
        clearInterval(userList);
      }
    }, 1000);
  }

  async loadRoles(userId: number) {
    let userRoles = await this.userRoleLogic.getUserRoleByUser(userId) as IUserRole[];
    this.roles = [];
    userRoles.forEach(async (el) => {
      let role = await this.roleLogic.getRole(el.roleId);
      this.roles.push(role);
    });
  }
}