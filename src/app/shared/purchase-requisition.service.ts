import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiServers } from '../common/Enums';
import { UrlManager } from '../common/UrlManager';
import { firstValueFrom } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class PurchaseRequisitionService {
  postheader: HttpHeaders = new HttpHeaders({ 'Accept': 'application/json', 'rejectUnauthorized': 'false', 'authorization': 'Bearer ' + LocalStorageService.getToken() as string });

  constructor(private http: HttpClient) {}

  ////Purchase Requisition Service Start////
  async GetPRDetail(prId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitionDetails', prId), { headers: this.postheader }));
  }
  async GetAllPruchaseRequisitions() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions/GetAllByUser', LocalStorageService.getUserId() + '/' + LocalStorageService.getSapDbName()), { headers: this.postheader }));
  }
  async GetAllPruchaseRequisitionsNotPosted() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'PurchaseRequisitions/GetAllNotPosted'), { headers: this.postheader }));
  }
  async GetSingle(id: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions', id), { headers: this.postheader }));
  }
  async GetHeaderUDFs(prId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions/GetHeaderUDFs', prId), { headers: this.postheader }));
  }
  async GetDetailUDFs(prDetailId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions/GetDetailUDFs', prDetailId), { headers: this.postheader }));
  }
  async SavePurchaseRequisition(pr: any, dbId: string) {
    return await firstValueFrom(this.http.post(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions', dbId), pr, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async DeletePurchaseRequisition(prId: any) {
    return await firstValueFrom(this.http.delete(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions', prId), { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async DeletePurchaseRequisitionDetail(prDetailId: any) {
    return await firstValueFrom(this.http.delete(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitionDetails', prDetailId), { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async UpdatePurchaseRequisition(id: any, pr: any) {
    return await firstValueFrom(this.http.put(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions', id), pr, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async UpdatePRNumber(id: any, prNo: any) {
    return await firstValueFrom(this.http.put(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions/UpdatePRNumber', id), prNo, { headers: this.postheader, observe: 'response' as 'response' }));
  }
  async getUnpostedPRWithDetailInJson(id: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions/GetUnPostedPRWithDetailByIdInJson', id), { headers: this.postheader, responseType: "json" }));
  }
  async isSaleRequisitionPosted(id: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'PurchaseRequisitions/IsPurchaseRequisitionPosted', id), { headers: this.postheader }));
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