import { Component } from '@angular/core';
import { AppInjector } from 'src/app/app.module';
import { ReportingService } from 'src/app/shared/reporting.service';

@Component({
  selector: 'app-ageing-report',
  templateUrl: './ageing-report.component.html',
  styleUrls: ['./ageing-report.component.css']
})
export class AgeingReportComponent {

  _reportSvc;
  _ageingReportData: any;

  constructor() {
    this._reportSvc = AppInjector.get(ReportingService);
  }

  async ngOnInit() {
    this._ageingReportData = await this._reportSvc.getAgeingReportData();

  }

  print() {
    console.log(this._ageingReportData);
    document.body.innerHTML = document.querySelectorAll("#ageingReport").item(1).innerHTML;
    window.print();
    // window.location.reload();    
  }
}
