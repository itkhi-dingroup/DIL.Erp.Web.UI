import { Component } from '@angular/core';

@Component({
  selector: 'app-test-report',
  templateUrl: './test-report.component.html',
  styleUrls: ['./test-report.component.css']
})
export class TestReportComponent {

  print() {
        console.log("Print button clicked...");
        alert("Print button clicked...");
        // document.body.innerHTML = document.all.item('#testReport').innerHTML;
        document.body.innerHTML = document.querySelectorAll("#testReport").item(0).innerHTML;
        window.print();
        window.location.reload();
  }

}
