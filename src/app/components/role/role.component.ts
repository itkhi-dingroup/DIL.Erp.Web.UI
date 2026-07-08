import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { RoleLogic, CompanyLogic } from 'src/app/common/BizLogics';
import { ICompany, IRole, IRolePartial } from 'src/app/shared/erp-models';

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.css']
})
export class RoleComponent {
  companies: ICompany[] = [];
  roles: IRole[] = [];

  rolesLogic;
  companiesLogic;
  selectedCompany:string = '';

  roleForm: FormGroup = new FormGroup({
    roleName: new FormControl('', Validators.required),
    userCode: new FormControl('', Validators.required),
    dbName: new FormControl('', Validators.required)
  });

  constructor(private toastrAlert: ToastrService) {
    this.rolesLogic = new RoleLogic();
    this.companiesLogic = new CompanyLogic();
  }

  async ngOnInit() {    
    this.companies = await this.companiesLogic.loadAllCompanies() as ICompany[];    
    if (this.companies.length <= 0)
      alert('Companies loading failed.');
    else console.log('Companies list loaded!!!');
    this.selectedCompany = this.companies[this.companies.length -1].dbName;    
    this.roles = await this.rolesLogic.getRolesByCompany(this.selectedCompany) as IRole[];

    this.roles = await this.rolesLogic.getRolesByCompany(this.selectedCompany) as IRole[];
  }

  async save() {
    if (this.roleForm.valid) {
      let role: IRolePartial = { 
        roleName: this.roleForm.value.roleName!.trim().toLowerCase(),
        sapUserCode: this.roleForm.value.userCode!,
        sapUserDbName: this.roleForm.value.dbName!
      }

      await this.rolesLogic.saveRole(role);

      this.roleForm.controls['roleName'].setValue('');
      this.roleForm.controls['userCode'].setValue('');

      setTimeout(async () => {
        this.roles = await this.rolesLogic.getRolesByCompany(this.selectedCompany) as IRole[]
      }, 500);
    }
    else this.toastrAlert.warning('Invalid role information.', 'Warning', { timeOut: 3000 });
  }

  async getRolesByCompany(event: any) {    
    this.selectedCompany = event.target.value as string
    this.roles = await this.rolesLogic.getRolesByCompany(this.selectedCompany) as IRole[];
  }  
}