import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { ErpInterceptor } from '../common/ErpInterceptor';
import { firstValueFrom } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({ providedIn: 'root' })
export class UdfService {
  intercept;

  constructor(private http: HttpClient) {
    this.intercept = new ErpInterceptor();
   }

  protected async getPurchaseOrderUDFs() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "UDFs/GetUDFs", LocalStorageService.getSapDbName()), { headers: this.intercept.addAuthHeader() }));
  }

  protected async syncPurchaseOrderUDFs() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "UDFs/SyncUDFs", LocalStorageService.getSapDbName()), { headers: this.intercept.addAuthHeader() }));
  }

  // protected async GetUDFs(tableName: string, formId: string, itemId: string, isTitleTable: boolean) {    
  //   let sapDbName = LocalStorageService.getSapDbName();
  //   let sapTplId = LocalStorageService.getSapTplId();
  //   let sapUserId = LocalStorageService.getSapUserId();
  //   return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'UDFs', tableName + '/' + sapDbName + '/' + sapTplId + '/' + sapUserId + '/' + formId + '/' + itemId + '/' + isTitleTable), { headers: this.intercept.addAuthHeader() }));
  // }

  protected async GetUDFs(tableName: string, isTitleTable: boolean) {    
    let sapDbName = LocalStorageService.getSapDbName();
    let sapTplId = LocalStorageService.getSapTplId();
    let sapUserId = LocalStorageService.getSapUserId();
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'UDFs', tableName + '/' + sapDbName + '/' + isTitleTable), { headers: this.intercept.addAuthHeader() }));
  }

  protected async GetUDFsDropdownMembers(tableName: string, fieldName: string) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'UDFs/GetDDMembers', tableName + '/' + fieldName), { headers: this.intercept.addAuthHeader() }));
  }
}