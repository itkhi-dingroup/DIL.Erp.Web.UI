import { NavigationService } from 'src/app/shared/navigation.service';
import { Component } from '@angular/core';
import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ICompany, IRole, IUser, IUserAuth } from 'src/app/shared/erp-models';
import { AppInjector } from 'src/app/app.module';
import { RoleLogic, CompanyLogic, UserRoleLogic, UserLogic } from 'src/app/common/BizLogics';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  navSvc;
  toastrSvc;
  selectedCompany: any;
  roleLogic;
  companyLogic;
  userRoleLogic;
  userLogic;

  loginForm: FormGroup = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  constructor() {
    this.navSvc = AppInjector.get(NavigationService);
    this.toastrSvc = AppInjector.get(ToastrService);
    this.roleLogic = new RoleLogic();
    this.companyLogic = new CompanyLogic();
    this.userRoleLogic = new UserRoleLogic();
    this.userLogic = new UserLogic();

    LocalStorageService.clear();
  }

  async ngOnInit() {
    await this.userLogic.getUserCount();
  }

  async login() {
    let userAuth: IUserAuth = {
      username: this.loginForm.value.username!,
      password: this.loginForm.value.password!
    };

    let sub = this.userLogic.logUserIn(userAuth).subscribe({
      next: async (res) => {
        let token = res.body?.toString();
        LocalStorageService.setToken(token!);
        let user = (await this.userLogic.getUserByUsername(this.loginForm.value.username!, token!));
        let userRole = (await this.userRoleLogic.getFirstUserRole(user.userId));
        let role = (await this.roleLogic.getRole(userRole.roleId));
        this.storeToLocalStorage(user, role);

        let companyInt = setInterval(async () => {
          let companies = (await this.companyLogic.getCompanies()) as ICompany[];
          if (companies.length > 0) {
            clearInterval(companyInt);
            let company = companies.find((c) => c.dbName == role.sapUserDbName) as ICompany;
            LocalStorageService.storeCompanyName(company.cmpName);
            LocalStorageService.storeSapDbName(role.sapUserDbName);
          }
        }, 1000);

        this.navSvc.navigateToHomeForm();
      },
      error: () => { this.toastrSvc.error("Invalid username or password", "Login", { timeOut: 3000 }); },
      complete: () => {
        sub.unsubscribe();
      }
    });
  }

  storeToLocalStorage(user: IUser, role: IRole) {
    LocalStorageService.storeUserId(user.userId.toString());
    LocalStorageService.storeUserUsername(user.username);
    LocalStorageService.storeUserFullName(user.firstName + ' ' + user.lastName);
    LocalStorageService.storeUserRoleId(role.roleId.toString());
    LocalStorageService.storeSapUserId(role.sapUserId.toString());
    LocalStorageService.storeSapUsername(role.sapUsername);
    LocalStorageService.storeSapUserCode(role.sapUserCode);
    LocalStorageService.storeSapTplId(role.sapUserTplId.toString());
    LocalStorageService.storeSapDbName(role.sapUserDbName);
    if (role.sapUserDbName === 'SpntestKhi')
      LocalStorageService.storeBranchId('19');
    else LocalStorageService.storeBranchId('1');
  }
}