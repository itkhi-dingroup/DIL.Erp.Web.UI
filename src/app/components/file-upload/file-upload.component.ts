import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { DocService } from '../../shared/doc.service';
import { Component } from '@angular/core';
import { AppInjector } from 'src/app/app.module';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.css'],
})
export class FileUploadComponent {
  DocSvc;
  constructor() {
    this.DocSvc = AppInjector.get(DocService);
  }

  file: any;
  onChangeFile(event: any) {
    if (event.target.files.length > 0) {
      this.file = event.target.files[0];
      let fileName:string = this.file.name;
      console.log(fileName);
      console.log(fileName.lastIndexOf('.'));
      // console.log(fileName.split('.', fileName))

      console.log('file loading was successful.');
    } else console.log('file lenght is less then 0.');
  }

  sendFile() {
    const formData = new FormData();
    formData.append('file', this.file);
    // formData.append('dbName', LocalStorageService.getSapDbName());
    this.DocSvc.uploadDocV2(formData).subscribe((res: any) => {
      console.log(res);
    });
  }

  fileName = '';
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const formData = new FormData();
      formData.append('docTemplate', file);
      this.DocSvc.uploadDoc(formData).subscribe((res) => {
        console.log(res);
      });
    }
  }

  // const formData = new FormData();
  // formData.append('file', file.data);
  // file.inProgress = true;
  // this.uploadSvc.sendFormData(formData).subscribe((event: any) => {
  //   if (typeof event === 'object') {
  //     console.log(event.body);
  //   }
  // });
  // }
}
