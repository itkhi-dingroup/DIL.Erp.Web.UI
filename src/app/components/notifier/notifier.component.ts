import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-notifier',
  templateUrl: './notifier.component.html',
  styleUrls: ['./notifier.component.css']
})
export class NotifierComponent {
  constructor(private toastr: ToastrService) { }

  SuccessMessage(title: string, message: string) {
    this.toastr.success(message, title);
  }
  ErrorMessage(title: string, message: string) {
    this.toastr.error(message, title);
  }
  WarningMessage(title: string, message: string) {
    this.toastr.warning(message, title);
  }
  InfoMessage(title: string, message: string) {
    this.toastr.info(message, title);
  }
}
