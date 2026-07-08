import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiServers } from '../common/Enums';
import { UrlManager } from '../common/UrlManager';
import { firstValueFrom } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class SaleOrderService {
  postheader: HttpHeaders = new HttpHeaders({ 'Accept': 'application/json', 'rejectUnauthorized': 'false', 'authorization': 'Bearer ' + LocalStorageService.getToken() as string });

  constructor(private http: HttpClient) {}

  ////Sale Order Service Start////
  async GetSODetail(soId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrderDetails', soId), { headers: this.postheader }));
  }
  async GetAllSaleOrders() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders/GetAllByUser', LocalStorageService.getUserId() + '/' + LocalStorageService.getSapDbName()), { headers: this.postheader }));
  }
  async GetAllSaleOrdersNotPosted() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'SaleOrders/GetAllNotPosted'), { headers: this.postheader }));
  }
  async GetSingle(id: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders', id), { headers: this.postheader }));
  }
  async GetHeaderUDFs(soId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders/GetHeaderUDFs', soId), { headers: this.postheader }));
  }
  async GetDetailUDFs(soDetailId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders/GetDetailUDFs', soDetailId), { headers: this.postheader }));
  }
  async SaveSaleOrder(so: any, dbId: string) {
    console.log(so);
    return await firstValueFrom(this.http.post(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders', dbId), so, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async DeleteSaleOrder(soId: any) {
    return await firstValueFrom(this.http.delete(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders', soId), { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async DeleteSaleOrderDetail(soDetailId: any) {
    return await firstValueFrom(this.http.delete(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrderDetails', soDetailId), { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async UpdateSaleOrder(id: any, so: any) {
    return await firstValueFrom(this.http.put(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders', id), so, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async UpdateSONumber(id: any, soNo: any) {
    return await firstValueFrom(this.http.put(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders/UpdateSONumber', id), soNo, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async getUnpostedSOWithDetailInJson(id: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders/GetUnPostedSOWithDetailByIdInJson', id), { headers: this.postheader, responseType: "json" }));
  }
  async isSaleOrderPosted(id: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'SaleOrders/IsSaleOrderPosted', id), { headers: this.postheader }));
  }
  getUserPermissionType(objectCode: number) {
    let sapUserId = LocalStorageService.getSapUserId();
    let erpUserId = LocalStorageService.getUserId();
    return this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Sap/GetPermissionType", objectCode + '/' + sapUserId + '/' + erpUserId), { headers: this.postheader, responseType: "text" });
  }
  getUserRolePermissions(objectCode: number) {
    return this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Sap/GetRolePermissions", objectCode + '/' + LocalStorageService.getUserRoleId()), { headers: this.postheader, responseType: "json" });
  }
}