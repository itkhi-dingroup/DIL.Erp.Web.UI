import { ToastrService } from 'ngx-toastr';
import { Component } from '@angular/core';
import { IRole, IUser } from 'src/app/shared/erp-models';
import { RoleLogic, UserLogic } from 'src/app/common/BizLogics';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  roles: IRole[] = [];

  confirmPassword: string = 'none';
  displayMsg: string = '';
  isAccountCreated: boolean = false;
  assignedRoles: IRole[] = [];
  selectedRole: number = 0;
  
  userLogic:UserLogic;
  registerForm:any;
  roleLogic;

  constructor(private toastrAlert: ToastrService) {
    this.userLogic = new UserLogic();
    this.roleLogic = new RoleLogic();
    this.registerForm = this.userLogic.UserRegistrationForm();
  }

  async ngOnInit() {
    this.roles = await this.roleLogic.getAllRoles() as IRole[];
    if (this.roles === null)
      alert('Roles loading failed.');
    else console.log('Roles list loaded!!!');
  }

  registerUser() {
    if (this.registerForm.valid) {
      let user: IUser = {
        userId: 0,
        firstName: this.registerForm.value.firstName!,
        lastName: this.registerForm.value.lastName!,
        username: this.registerForm.value.username!,
        password: this.registerForm.value.password!,
        isActive: true,
        roles: this.assignedRoles
      }
      if (this.registerForm.controls.password.value === this.registerForm.controls.confirmPassword.value) {        
        if (user.roles?.length! > 0) {
          this.userLogic.saveUser(user);
          this.registerForm.reset();
          this.assignedRoles = [];
        }
        else this.toastrAlert.warning('Atleast 1 User Role is required', 'Warning', { timeOut: 3000 });
      }
      else this.toastrAlert.warning('Password does not match.', 'Warning', { timeOut: 3000 });
    }
    else this.toastrAlert.warning('Invalid User information.', 'Warning', { timeOut: 3000 });
  }

  assignRole() {
    let roleId = this.registerForm.controls['role'].value?.toString();
    if (parseInt(roleId!) > 0) {
      const checkRoleExistancy = this.assignedRoles.find(x => x.roleId === parseInt(roleId!));
      if (checkRoleExistancy === undefined) {
        let selectedRole = this.roles.find(x => x.roleId === parseInt(roleId!)) as IRole
        this.assignedRoles.push(selectedRole);
      }
      else alert("Selected 'Role' already assigned.");
    }
  }

  changeSelectedRole(event: any) {
    let el = event.target.value;
    this.selectedRole = el;
  }

  removeAssignedRole(i: number) {
    this.assignedRoles.splice(i, 1);
  }
}