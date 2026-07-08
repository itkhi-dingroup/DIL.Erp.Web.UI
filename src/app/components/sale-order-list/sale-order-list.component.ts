import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { GlobalFuncs } from 'src/app/common/GlobalFuncs';
import { ISaleOrder, ISaleOrderDetail, ISapSaleOrder, ISapSaleOrderDetail } from 'src/app/shared/erp-models';
import { NavigationService } from 'src/app/shared/navigation.service';
import { SaleOrderService } from 'src/app/shared/sale-order.service';
import { SapService } from 'src/app/shared/sap.service';

@Component({
  selector: 'app-sale-order-list',
  templateUrl: './sale-order-list.component.html',
  styleUrls: ['./sale-order-list.component.css']
})
export class SaleOrderListComponent {

  saleOrders: any;
  notPostedSOsList: ISaleOrder[] = [];
  notPostedSODetailsList: ISaleOrderDetail[] = [];
  sapSos: ISapSaleOrder[] = [];
  sapSods: ISapSaleOrderDetail[] = [];
  selectedSOsForPost: number = 0;

  constructor(private soSvc: SaleOrderService, private navSvc: NavigationService, private sapSvc: SapService, private toastrAlert: ToastrService) { }

  ngOnInit() {
    this.LoadSOs();
  }

  async LoadSOs() {
    this.saleOrders = await this.soSvc.GetAllSaleOrders() as ISaleOrder[];
  }

  async deleteSO(id: any) {
    let isPosted = await this.soSvc.isSaleOrderPosted(id);
    if (!isPosted) {
      if (confirm('Do you really want to deleted selected SO?')) {
        let res = await this.soSvc.DeleteSaleOrder(id);
        if (res.status === 200) {
          this.toastrAlert.success('Removed Successfully.', 'Sale Order')
          await this.LoadSOs();
        } else this.toastrAlert.error('Failed to Remove.', 'Sale Order');
      }
    }
    else this.toastrAlert.warning("Sale Order already posted and can't be deleted.", "Sale Order", { timeOut: 3000 });
  }

  async editSO(id: any) {
    let isPosted = await this.soSvc.isSaleOrderPosted(id);
    if (!isPosted)
      this.navSvc.navigateToSaleOrderFormWithSONo(id);
    else this.toastrAlert.warning("Sale Order already posted and can't be edited.", "Sale Order", { timeOut: 3000 });
  }
  async viewSO(id: any) {
    this.navSvc.navigateToSaleOrderFormWithSONo(id);
  }

  async sapLogin() {
    let login = await this.sapSvc.login();
    if (login.status === 200)
      console.log("Sap login succeeded." + login.status);
    else console.log("Sap login failed." + login.status);
    return login;
  }

  async sapLogout() {
    let logout = await this.sapSvc.logout();
    if (logout.status === 204)
      console.log("Sap logout succeeded." + logout.status);
    else console.log("Sap logout failed." + logout.status);
  }

  async UpdateSONumber(soId: any, soNo: any) {
    let po = await this.soSvc.UpdateSONumber(soId, soNo);
    if (po.status === 200) {
      console.log('SOID: ' + soId + " was successfully posted.");
      return true;
    }
    else {
      console.log(po.status);
      return false;
    }
  }

  addOrRemoveSOId(soId: number) {
    if (soId > 0) {
      this.selectedSOsForPost = soId;
    }
  }

  async postSaleOrders() {
    try {
      if (this.selectedSOsForPost > 0) {
        let login = await this.sapLogin();
        if (login.status === 200) {
          let dataInJson = await this.soSvc.getUnpostedSOWithDetailInJson(this.selectedSOsForPost) as string;
          let postedSO = await this.sapSvc.postSaleOrder(dataInJson);
          console.log(postedSO);
          if (postedSO !== undefined) {
            let soNo = (postedSO.body as ISapSaleOrder).DocNum;
            if (soNo > 0 && this.selectedSOsForPost > 0) {
              await this.UpdateSONumber(this.selectedSOsForPost, soNo);
              console.log(`Sale Orders with ID:${this.selectedSOsForPost} was posted successfully.`);
              this.toastrAlert.success(`Sale Orders with ID:${this.selectedSOsForPost} was posted successfully.`, "Sale Order", { timeOut: 3000 });
              this.selectedSOsForPost = 0;
              this.LoadSOs();
            }
          }
        }
      }
      else {
        console.log("No unposted Sale Order was found!!!")
        this.toastrAlert.info("No Sale Order was selected!!!", "Sale Order", { timeOut: 3000 });
      }
    } catch (error) {
      console.log(error);
    }
    finally {
      this.sapLogout();
    }
  }
}