import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CompanyLogic, RoleLogic } from 'src/app/common/BizLogics';
import { ICompany, IRole } from 'src/app/shared/erp-models';

@Component({
  selector: 'app-role-permission',
  templateUrl: './role-permission.component.html',
  styleUrls: ['./role-permission.component.css']
})
export class RolePermissionComponent {
  companies: ICompany[] = [];
  roles: IRole[] = [];
  selectedCompany:string = '';
  rolesLogic;
  companiesLogic;

  constructor(private toastrAlert: ToastrService) {
    this.rolesLogic = new RoleLogic();
    this.companiesLogic = new CompanyLogic();
  }

  async getRolesByCompany(event: any) {
    this.selectedCompany = event.target.value as string
    this.roles = await this.rolesLogic.getRolesByCompany(this.selectedCompany) as IRole[];
  }
}
