import { Router } from '@angular/router';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  constructor(private router: Router) {}

  navigateToDashboardForm() {
    this.router.navigateByUrl('/dashboard');
  }
  navigateToHomeForm() {
    this.router.navigateByUrl('/home');
  }
  navigateToLoginForm() {
    this.router.navigateByUrl('/login');
  }
  navigateToRegisterForm() {
    this.router.navigateByUrl('/register');
  }
  navigateToUserListForm() {
    this.router.navigateByUrl('/users');
  }   
  
  navigateToPurchaseOrderFormWithPONo(poNo: any) {
    this.router.navigateByUrl('/purchaseorder/' + poNo);
  }

  navigateToPurchaseRequisitionFormWithPRNo(prNo: any) {
    this.router.navigateByUrl('/purchaserequisition/' + prNo);
  }
  
  navigateToPurchaseOrderForm() {
    this.router.navigateByUrl('/purchaseorder');
  }
  navigateToPurchaseOrdersList() {
    this.router.navigateByUrl('/purchaseorders');
  }

  navigateToPurchaseRequisitionsList() {
    this.router.navigateByUrl('/purchaserequisitions');
  }

  navigateToSaleOrderFormWithSONo(soNo: any) {
    this.router.navigateByUrl('/saleorder/' + soNo);
  }
  navigateToSaleOrderForm() {
    this.router.navigateByUrl('/saleorder');
  }
  navigateToSaleOrdersList() {
    this.router.navigateByUrl('/saleorders');
  }

  navigateToUDFsList() {
    this.router.navigateByUrl('/udfs');
  }
  navigateToUDF() {
    this.router.navigateByUrl('/udf');
  }
}