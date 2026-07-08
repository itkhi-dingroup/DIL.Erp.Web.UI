import { Injectable } from '@angular/core';
import { ErpInterceptor } from '../common/ErpInterceptor';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ApiServers } from '../common/Enums';
import { UrlManager } from '../common/UrlManager';
import { IReportDoc } from './erp-models';

@Injectable({
  providedIn: 'root',
})
export class DocService {
  intercept;
  constructor(private http: HttpClient) {
    this.intercept = new ErpInterceptor();
  }

  // uploadDoc(doc: any) {
  //   return this.http.post(
  //     UrlManager.getUrl(ApiServers.DIL, 'Docs/upload'),
  //     doc,
  //     {
  //       headers: this.intercept.getToken(),
  //       observe: 'response' as 'response',
  //     }
  //   );
  // }

  uploadDoc(formData: any) {
    return this.http.post(
      UrlManager.getUrl(ApiServers.DIL, 'Docs/Upload'),
      formData,
      {
        headers: this.intercept.addAuthHeader(),
        reportProgress: true,
        observe: 'events',
      }
    );
  }

  uploadDocV2(formData: any) {
    return this.http.post(
      UrlManager.getUrl(ApiServers.FS, 'Files/UploadFiles'),
      formData,
      {
        headers: this.intercept.addAuthHeader(),
        reportProgress: true,
        observe: 'events',
      }
    );
  }

  getDocParams(docName: string) {
    return this.http.get(
      UrlManager.getUrlWithId(ApiServers.DIL, 'Docs/GetCRParams', docName),
      { headers: this.intercept.addAuthHeader() }
    );
  }

  getDocParamValues(docParamId: number) {
    return this.http.get(
      UrlManager.getUrlWithId(
        ApiServers.DIL,
        'Docs/GetParamValues',
        docParamId
      ),
      { headers: this.intercept.addAuthHeader() }
    );
  }

  viewDoc(model: IReportDoc) {
    // return this.http.post('https://localhost:44398/Home/ViewReport', model, {
    //   headers: this.intercept.getToken(),
    // });
    // return this.http.post('https://localhost:44398/Home/ViewReport', {
    //   headers: this.intercept.getToken(),
    // });

    window.open('https://localhost:44398/Home/ViewReport');
  }
}
