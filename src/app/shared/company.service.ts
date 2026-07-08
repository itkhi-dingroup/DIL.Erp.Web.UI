import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { ErpInterceptor } from '../common/ErpInterceptor';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  intercept;  
  constructor(private http: HttpClient) { 
    this.intercept = new ErpInterceptor();    
  }
  async getCompanies() {
    return await firstValueFrom(
      this.http.get(UrlManager.getUrl(ApiServers.DIL, 'Companies'), {
        headers: this.intercept.addAuthHeader(), responseType: 'json'
      })
    );
  }
}
