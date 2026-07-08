import { LocalStorageService } from './local-storage.service';
import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { firstValueFrom } from 'rxjs';
import { ISapUserAuth } from './erp-models';

@Injectable({ providedIn: 'root' })
export class SapService {
  constructor(private http: HttpClient) { }
  async login() {
    let userAuth: ISapUserAuth = {
      UserName: "DS",
      Password: "123456",
      CompanyDB: LocalStorageService.getSapDbName() as string
    }

    const httpOptions = {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
      withCredentials: true,
      observe: 'response' as 'response',
    };
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.SAP, "Login"), userAuth, httpOptions));
  }

  async logout() {
    const httpOptions = {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
      withCredentials: true,
      observe: 'response' as 'response'
    };
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.SAP, "Logout"), '', httpOptions));
  }

  async postPurchaseOrder(po: string) {        
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.SAP, "PurchaseOrders"), po, { headers: { 'Content-Type': 'application/json' }, withCredentials: true, responseType: 'json', observe: 'response' as 'response' }));
  }

  async postPurchaseRequisition(pr: string) {        
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.SAP, "PurchaseRequisition"), pr, { headers: { 'Content-Type': 'application/json' }, withCredentials: true, responseType: 'json', observe: 'response' as 'response' }));
  }

  async postSaleOrder(so: string) {    
    console.log(so);
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.SAP, "Orders"), so, { headers: { 'Content-Type': 'application/json' }, withCredentials: true, responseType: 'json', observe: 'response' as 'response' }));
  }
}