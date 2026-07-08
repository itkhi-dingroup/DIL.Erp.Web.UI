import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiServers } from '../common/Enums';
import { UrlManager } from '../common/UrlManager';
import { firstValueFrom } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class PurchaseOrderService {
  postheader: HttpHeaders = new HttpHeaders({ 'Accept': 'application/json', 'rejectUnauthorized': 'false', 'authorization': 'Bearer ' + LocalStorageService.getToken() as string });

  constructor(private http: HttpClient) {}

  ////Purchase Order Service Start////
  async GetPODetail(poId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrderDetails', poId), { headers: this.postheader }));
  }
  async GetAllPruchaseOrders() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders/GetAllByUser', LocalStorageService.getUserId() + '/' + LocalStorageService.getSapDbName()), { headers: this.postheader }));
  }
  async GetAllPruchaseOrdersNotPosted() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'PurchaseOrders/GetAllNotPosted'), { headers: this.postheader }));
  }
  async GetSingle(id: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders', id), { headers: this.postheader }));
  }
  async GetHeaderUDFs(poId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders/GetHeaderUDFs', poId), { headers: this.postheader }));
  }
  async GetDetailUDFs(poDetailId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders/GetDetailUDFs', poDetailId), { headers: this.postheader }));
  }
  async SavePurchaseOrder(po: any, dbId: string) {
    return await firstValueFrom(this.http.post(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders', dbId), po, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async DeletePurchaseOrder(poId: any) {
    return await firstValueFrom(this.http.delete(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders', poId), { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async DeletePurchaseOrderDetail(poDetailId: any) {
    return await firstValueFrom(this.http.delete(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrderDetails', poDetailId), { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async UpdatePurchaseOrder(id: any, po: any) {
    return await firstValueFrom(this.http.put(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders', id), po, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async UpdatePONumber(id: any, poNo: any) {
    return await firstValueFrom(this.http.put(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders/UpdatePONumber', id), poNo, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async getUnpostedPOWithDetailInJson(id: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders/GetUnPostedPOWithDetailByIdInJson', id), { headers: this.postheader, responseType: "json" }));
  }
  async isSaleOrderPosted(id: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseOrders/IsPurchaseOrderPosted', id), { headers: this.postheader }));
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
