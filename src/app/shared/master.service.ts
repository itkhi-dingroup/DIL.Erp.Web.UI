import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { Injectable } from '@angular/core';
import { UrlManager } from '../common/UrlManager';
import { ErpInterceptor } from '../common/ErpInterceptor';
import { HttpClient } from '@angular/common/http';
import { ApiServers } from '../common/Enums';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MasterService {
  intercept;

  constructor(private http: HttpClient) {
    this.intercept = new ErpInterceptor();
  }

  protected async getBusinessPartners(series: string, cardType: string) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "BusinessPartners", series + '/' + cardType), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getBranches() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "Branches"), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getPaymentTerms() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "PaymentTerms"), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getAllItems() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Items/GetAll", LocalStorageService.getSapDbName()), { headers: this.intercept.addAuthHeader() }));
  }

  protected async getActiveItems() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Items/GetAllActive", LocalStorageService.getSapDbName()), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getActiveItemsBySeries(series: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Items/GetAllActive", LocalStorageService.getSapDbName() + '/' + series), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getActiveItemsByBranch(branchId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Items/GetAllByBranch", LocalStorageService.getSapDbName() + '/' + branchId), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getActiveSellItemsByBranch(branchId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Items/GetAllSellItemsByBranch", LocalStorageService.getSapDbName() + '/' + branchId), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getInactiveItems() {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Items/GetAllInactive", LocalStorageService.getSapDbName()), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getVatGroups(category: string) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "VATGroups", category), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getWarehouses(bplId: any) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Warehouses/GetAll", LocalStorageService.getSapDbName() + '/' + bplId), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getWarehousesByItemCode(bplId: number, itemCode: string) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "Warehouses/GetAll", LocalStorageService.getSapDbName() + '/' + bplId + '/' + itemCode), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getCurrencyCodes() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "CurrencyCodes"), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getSeries(objectCode: string, branchId: string, groupCode: number) {
    return firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "MasterDatas/GetSeries", objectCode + '/' + branchId + '/' + groupCode), { headers: this.intercept.addAuthHeader() }));
  }
  protected async getShippingTypes() {
    return firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "MasterDatas/GetShippingTypes"), { headers: this.intercept.addAuthHeader() }));
  }

  protected async getSlpCodes() {
    return firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "MasterDatas/GetSlpCodes"), { headers: this.intercept.addAuthHeader() }));
  }

  protected async getVendorGroups(groupType: string) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, "MasterDatas/GetVendorGroups", groupType), { headers: this.intercept.addAuthHeader() }));
  }
  
  protected async getActiveUoMs() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "MasterDatas/GetUoMs"), { headers: this.intercept.addAuthHeader() }));
  }

  protected async GetSOPackingCodes() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, "MasterDatas/GetPackingCodes"), { headers: this.intercept.addAuthHeader() }));
  }
}