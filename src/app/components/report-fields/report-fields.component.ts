import { FormControl, FormGroup } from '@angular/forms';
import { DocService } from './../../shared/doc.service';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IDocParam, IDocParamVal, IReportDoc } from 'src/app/shared/erp-models';

@Component({
  selector: 'app-report-fields',
  templateUrl: './report-fields.component.html',
  styleUrls: ['./report-fields.component.css'],
})
export class ReportFieldsComponent {
  constructor(
    private docSvc: DocService,
    private activeroute: ActivatedRoute
  ) {}

  docUID: string | null = '';
  docParams: IDocParam[] = [];
  docParamValues: IDocParamVal[] = [];
  fg = new FormGroup({});

  async ngOnInit() {
    this.docUID = this.activeroute.snapshot.paramMap.get('docName');
    await this.loadReportParams(this.docUID!);
  }

  async loadReportParams(reportName: string) {
    this.docSvc.getDocParams(reportName).subscribe((res) => {
      this.docParams = res as IDocParam[];
      this.docParams.forEach((param) => {
        this.fg.addControl(`${param.paramName}`, new FormControl());
        if (param.isDiscrete === true) {
          this.docSvc.getDocParamValues(param.id).subscribe((res) => {
            param.opts = res as IDocParamVal[];
          });
        }
      });
    });
  }

  viewReport() {
    // if (this.fg.valid) {
    // console.log(Object.keys(this.fg.controls).length);
    // console.log(Object.keys(this.fg.controls));
    // console.log(Object.keys(this.fg.controls)[0]);
    // console.log(Object.keys(this.fg.controls)[1]);
    // console.log(Object.values(this.fg.controls)[2]);

    const repDoc = {} as IReportDoc;
    // const keyValPairs: string[] = [];
    repDoc!.docUID = this.docUID;
    let tmpTabKV: { key: string; value: string }[] = [];
    for (let i = 0; i < Object.keys(this.fg.controls).length; i++) {
      tmpTabKV.push({
        key: Object.keys(this.fg.controls)[i] as string,
        value: (Object.values(this.fg.controls)[i] as FormControl)
          .value as string,
      });

      // tmpTabKV.push({ key: projet.libelle, value: statKV.value });
    }

    repDoc.keyValPairs = tmpTabKV;

    // }
    window.open(
      'https://localhost:44398/ReportViewer.aspx' +
        this.generateQueryString(repDoc)
    );
    // this.docSvc.viewReport(repDoc).subscribe((res) => {
    //   console.log(res);
    // });
  }

  generateQueryString(repDoc: IReportDoc): string {
    let queryStr = '?docUID=' + repDoc.docUID;
    repDoc.keyValPairs.forEach((pair) => {
      queryStr = queryStr + '&' + pair.key + '=' + pair.value;
    });
    return queryStr;
  }

  // const countControls = (control: AbstractControl): number => {
  //   if (control instanceof FormControl) {
  //     return 1;
  //   }

  //   // if (control instanceof FormArray) {
  //   //   return control.controls.reduce((acc, curr) => acc + countControls(curr), 1)
  //   // }

  //   if (control instanceof FormGroup) {
  //     return Object.keys(control.controls)
  //       .map(key => control.controls[key])
  //       .reduce((acc, curr) => acc + countControls(curr), 1);
  //   }
  // }
  // const file: File;

  // if (file) {
  //   this.fileName = file.name;
  //   const formData = new FormData();
  //   formData.append('docTemplate', file);
  //   console.log(file.name);
  //   console.log(file.size);
  //   console.log(file.type);
  //   // console.log(formData);
  //   console.log(file);
  //   this.impDocSvc.PostDoc(formData).subscribe((res) => {
  //     console.log(res);
  //   });
  // }
}
