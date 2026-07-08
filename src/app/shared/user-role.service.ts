import { Injectable } from '@angular/core';
import { IUserRole } from './erp-models';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ErpInterceptor } from '../common/ErpInterceptor';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  intercept;

  constructor(private http: HttpClient) { 
    this.intercept = new ErpInterceptor();    
  }

  protected async save(userRole: IUserRole) {
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.DIL, 'UserRoles'), userRole, { headers: this.intercept.addAuthHeader(), observe: 'response' as 'response' }));
  }

  protected async getCount() {
    return await firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'UserRoles/GetCount')));
  }

  protected async getFirst(userId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'UserRoles/GetFirst', userId))) as IUserRole;
  }

  protected async getByUser(userId: number) {
    return await firstValueFrom(this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'UserRoles/GetByUser', userId), { headers: this.intercept.addAuthHeader() })) as IUserRole[];
  }
}
