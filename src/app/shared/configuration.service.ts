import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { ErpInterceptor } from '../common/ErpInterceptor';

@Injectable({ providedIn: 'root' })
export class ConfigurationService {
  _baseUrl: string = 'Configurations/';

  intercept;  
  constructor(private http: HttpClient) { 
    this.intercept = new ErpInterceptor();  
  }

  getCompleteUrl(url: string): string {
    return this._baseUrl + url;
  }

  getConfObjects() {    
    return this.http.get(UrlManager.getUrl(ApiServers.DIL,this.getCompleteUrl("GetObjects")), { headers: this.intercept.addAuthHeader() });
  }
  
}
