import { Injectable } from '@angular/core';
import { ApiServers } from '../common/Enums';
import { firstValueFrom } from 'rxjs';
import { UrlManager } from '../common/UrlManager';
import { HttpClient } from '@angular/common/http';
import { IRolePartial } from './erp-models';
import { ErpInterceptor } from '../common/ErpInterceptor';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private intercept;
  constructor(private http: HttpClient) {
    this.intercept = new ErpInterceptor();
  }

  protected async get(roleId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'Roles', roleId), { headers: this.intercept.addCompleteHeader() }));
  }

  protected async getAll() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'Roles'), { headers: this.intercept.addCompleteHeader() }));
  }

  protected async getByCompany(dbName: string) {
    return firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'Roles/GetByCompany', dbName), { headers: this.intercept.addCompleteHeader(), observe: 'response' as 'response' }));
  }

  protected async getCount() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'Roles/GetCount'), { headers: this.intercept.addCompleteWithoutTokenHeader() }));
  }

  protected save(role: IRolePartial) {
    return this.http.post(UrlManager.getUrl(ApiServers.DIL, 'Roles'), role, { headers: this.intercept.addCompleteHeader(), observe: 'response' as 'response' });
  }
}