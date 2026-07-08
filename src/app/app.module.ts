import { NotifierComponent } from './components/notifier/notifier.component';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { Injector, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { PurchaseOrderComponent } from './components/purchase-order/purchase-order.component';
import { SaleOrderComponent } from './components/sale-order/sale-order.component';
import { ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { ToastrModule } from 'ngx-toastr';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LayoutModule } from '@angular/cdk/layout';
import { PurchaseOrderListComponent } from './components/purchase-order-list/purchase-order-list.component';
import { LogoutComponent } from './components/logout/logout.component';
import { HomeComponent } from './components/home/home.component';
import { LayoutComponent } from './components/layout/layout.component';
import { LoadingComponent } from './components/loading/loading.component';
import { LoadingInterceptor } from './loading.interceptor';
import { UserListComponent } from './components/user-list/user-list.component';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { UDFListComponent } from './components/udf-list/udf-list.component';
import { MappingsComponent } from './components/mappings/mappings.component';
import { SeriesMappingComponent } from './components/series-mapping/series-mapping.component';
import { UdfMappingComponent } from './components/udf-mapping/udf-mapping.component';
import { TestReportComponent } from './components/test-report/test-report.component';
import { AgeingReportComponent } from './components/ageing-report/ageing-report.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { ReportFieldsComponent } from './components/report-fields/report-fields.component';
import { RoleComponent } from './components/role/role.component';
import { RolePermissionComponent } from './components/role-permission/role-permission.component';
import { SaleOrderListComponent } from './components/sale-order-list/sale-order-list.component';
import { PurchaseRequisitionComponent } from './components/purchase-requisition/purchase-requisition.component';
import { PurchaseRequisitionListComponent } from './components/purchase-requisition-list/purchase-requisition-list.component';

@NgModule({
  declarations: [
    AppComponent,
    RegisterComponent,
    DashboardComponent,
    PurchaseOrderComponent,
    SaleOrderComponent,
    SaleOrderComponent,
    PageNotFoundComponent,
    NotifierComponent,
    PurchaseOrderListComponent,
    PurchaseRequisitionListComponent,
    PurchaseRequisitionComponent,
    SaleOrderListComponent,
    LogoutComponent,
    HomeComponent,
    LayoutComponent,
    LoadingComponent,    
    UserListComponent,
    LoginComponent,
    UDFListComponent,
    MappingsComponent,
    SeriesMappingComponent,
    UdfMappingComponent,
    TestReportComponent,
    AgeingReportComponent,
    FileUploadComponent,
    ReportFieldsComponent,
    RoleComponent,
    RolePermissionComponent,
    PurchaseRequisitionComponent,
    PurchaseRequisitionListComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,    
    ToastrModule.forRoot({ preventDuplicates: true, timeOut: 2000 }),    
    LayoutModule  
  ],
  //  providers: [ { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptorService, multi: true } ],
  // providers: [{ provide: LocationStrategy, useClass: HashLocationStrategy }],
  providers: [{ provide: LocationStrategy, useClass: HashLocationStrategy }, { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true }],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor(private injector: Injector) {
    AppInjector = this.injector;
  }
}
export let AppInjector: Injector;
