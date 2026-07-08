import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
class Post {
  constructor(public id: string, public title: string, public body: string) {}
}
@Injectable({
  providedIn: 'root',
})
export class PostService {
  private endpoint = 'https://jsonplaceholder.typicode.com/xyz';
  constructor(private http: HttpClient) {}
  getPost(): Observable<Post[]> {
    return this.http
      .get<Post[]>(this.endpoint)
      .pipe(retry(1), catchError(this.handleError));
  }
  handleError(error:any) {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      // client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.log(errorMessage);
    return throwError(() => {
        return errorMessage;
    });
  }
}
