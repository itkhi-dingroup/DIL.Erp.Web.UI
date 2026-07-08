import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UrlManager } from '../common/UrlManager';
import { ApiServers } from '../common/Enums';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ErpInterceptor } from '../common/ErpInterceptor';

@Injectable({
  providedIn: 'root',
})
export class ReportingService {
  intercept;
  constructor(private http: HttpClient) {
    this.intercept = new ErpInterceptor();
  }

  async getAgeingReportData() {
    return await firstValueFrom(
      this.http.get(
        UrlManager.getUrl(ApiServers.DIL, 'Reports/GetAgeingReportData'),
        { headers: this.intercept.addAuthHeader() }
      )
    );
  }

  getReportParameters(docName: string) {
    return this.http.get(
      'https://localhost:44304/Reports/GetReport?docName=' + docName,
      { headers: this.intercept.addAuthHeader() }
    );
  }
}
