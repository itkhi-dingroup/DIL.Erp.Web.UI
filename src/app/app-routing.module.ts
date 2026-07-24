import { SeriesMappingComponent } from './components/series-mapping/series-mapping.component';
import { UdfMappingComponent } from './components/udf-mapping/udf-mapping.component';
import { MappingsComponent } from './components/mappings/mappings.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { LayoutComponent } from './components/layout/layout.component';
import { LogoutComponent } from './components/logout/logout.component';
import { PurchaseOrderListComponent } from './components/purchase-order-list/purchase-order-list.component';
import { PurchaseOrderComponent } from './components/purchase-order/purchase-order.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AuthGuard } from './guards/auth.guard';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { HomeComponent } from './components/home/home.component';
import { RegisterComponent } from './components/register/register.component';
import { UDFListComponent } from './components/udf-list/udf-list.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { ReportFieldsComponent } from './components/report-fields/report-fields.component';
import { RoleComponent } from './components/role/role.component';
import { RolePermissionComponent } from './components/role-permission/role-permission.component';
import { SaleOrderListComponent } from './components/sale-order-list/sale-order-list.component';
import { SaleOrderComponent } from './components/sale-order/sale-order.component';
import { PurchaseRequisitionListComponent } from './components/purchase-requisition-list/purchase-requisition-list.component';
import { PurchaseRequisitionComponent } from './components/purchase-requisition/purchase-requisition.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,    
    children: [      
      {
        path: 'home',
        component: HomeComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'users',
        component: UserListComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'register',
        component: RegisterComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'roles',
        component: RoleComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'rolepermissions',
        component: RolePermissionComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'purchaseorder',
        component: PurchaseOrderComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'purchaserequisition',
        component: PurchaseRequisitionComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'purchaserequisition/:prNo',
        component: PurchaseRequisitionComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'purchaseorder/:poNo',
        component: PurchaseOrderComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'purchaserequisitions',
        component: PurchaseRequisitionListComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'purchaseorders',
        component: PurchaseOrderListComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'saleorder',
        component: SaleOrderComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'saleorder/:soNo',
        component: SaleOrderComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'saleorders',
        component: SaleOrderListComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'mappings',
        component: MappingsComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'udfmapping',
        component: UdfMappingComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'seriesmapping',
        component: SeriesMappingComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'logout',
        component: LogoutComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'udfs',
        component: UDFListComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'file-upload',
        component: FileUploadComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'reportParams/:docName',
        component: ReportFieldsComponent,
        canActivate: [AuthGuard],
      },
    ],
    canActivate: [AuthGuard]
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: '**',    
    component: PageNotFoundComponent,
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
