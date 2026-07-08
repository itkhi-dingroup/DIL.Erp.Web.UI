import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { firstValueFrom } from 'rxjs';
import { ErpInterceptor } from '../common/ErpInterceptor';
import { IUser, IUserAuth } from './erp-models';
import { map, retry } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  intercept;
  constructor(private http: HttpClient) { 
    this.intercept = new ErpInterceptor();
  }

  protected async save(user: IUser) {
    return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.DIL, 'Users'), user, {
      headers: this.intercept.addAuthHeader(), observe: 'response' as 'response'
    }));
  }

  // protected async saveIfNotExists(user: IUser) {
  //   return await firstValueFrom(this.http.post(UrlManager.getUrl(ApiServers.DIL, 'Users/IfNotFound'), user, { observe: 'response' as 'response' }));
  // }

  protected getByUsername(username: string, token: string) {
    return firstValueFrom(
      this.http.get(UrlManager.getUrlWithId(ApiServers.DIL, 'Users/GetByUsername', username), { headers: new HttpHeaders({ 'authorization': 'Bearer ' + token as string }) }).pipe(map((response) => response), retry(3))
    );
  }

  protected getAll() {
    return firstValueFrom(
      this.http.get(UrlManager.getUrl(ApiServers.DIL, 'Users'), {
        headers: this.intercept.addAuthHeader(),
      })
    );
  }

  protected login(user: IUserAuth) {
    return this.http.post(
      UrlManager.getUrl(ApiServers.DIL, 'Authentication/token'),
      user, { responseType: "text",  observe: 'response' as 'response' }
    );
  }

  protected getCount() {
    return firstValueFrom(this.http.get(UrlManager.getUrl(ApiServers.DIL, 'Users/GetCount')));
  }
}
