import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { UserLogic } from '../common/BizLogics';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  userLogic;
  constructor(private router: Router) { 
    this.userLogic = new UserLogic();
  }
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      if (this.userLogic.isUserLoggedIn())
      return true;
    else {      
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }
  }
  
}
