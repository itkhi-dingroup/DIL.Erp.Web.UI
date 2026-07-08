import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { IPurchaseRequisition, IPurchaseRequisitionDetail, ISapPurchaseRequisition, ISapPurchaseRequisitionDetail } from 'src/app/shared/erp-models';
import { NavigationService } from 'src/app/shared/navigation.service';
import { PurchaseRequisitionService } from 'src/app/shared/purchase-requisition.service';
import { SapService } from 'src/app/shared/sap.service';

@Component({
  selector: 'app-purchase-requisition-list',
  templateUrl: './purchase-requisition-list.component.html',
  styleUrls: ['./purchase-requisition-list.component.css']
})
export class PurchaseRequisitionListComponent {
purchaseRequisitions: any;
  notPostedPRsList: IPurchaseRequisition[] = [];
  notPostedPRDetailsList: IPurchaseRequisitionDetail[] = [];
  sapPrs: ISapPurchaseRequisition[] = [];
  sapPrds: ISapPurchaseRequisitionDetail[] = [];
  selectedPRsForPost: number = 0;

  constructor(private prSvc: PurchaseRequisitionService, private navSvc: NavigationService, private sapSvc: SapService, private toastrAlert: ToastrService) { }

  ngOnInit() {
    this.LoadPRs();
  }

  async LoadPRs() {
    this.purchaseRequisitions = await this.prSvc.GetAllPruchaseRequisitions() as IPurchaseRequisition[];
  }

  async deletePR(id: any) {
    let isPosted = await this.prSvc.isSaleRequisitionPosted(id);
    if (!isPosted) {
      if (confirm('Do you really want to deleted selected PO?')) {
        let res = await this.prSvc.DeletePurchaseRequisition(id);
        if (res.status === 200) {
          this.toastrAlert.success('Removed Successfully.', 'Purchase Requisition')
          await this.LoadPRs();
        } else this.toastrAlert.error('Failed to Remove.', 'Purchase Requisition');
      }
    }
    else this.toastrAlert.warning("Purchase Requisition already posted and can't be deleted.", "Purchase Requisition", { timeOut: 3000 });
  }

  async editPR(id: any) {
    let isPosted = await this.prSvc.isSaleRequisitionPosted(id);
    if (!isPosted)
      this.navSvc.navigateToPurchaseRequisitionFormWithPRNo(id);
    else this.toastrAlert.warning("Purchase Requisition already posted and can't be edited.", "Purchase Requisition", { timeOut: 3000 });
  }
  async viewPR(id: any) {
    this.navSvc.navigateToPurchaseRequisitionFormWithPRNo(id);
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

  async UpdatePRNumber(prId: any, prNo: any) {
    let pr = await this.prSvc.UpdatePRNumber(prId, prNo);
    if (pr.status === 200) {
      console.log('POID: ' + prId + " was successfully posted.");
      return true;
    }
    else {
      console.log(pr.status);
      return false;
    }
  }

  addOrRemovePRId(prId: number) {
    if (prId > 0) {
      this.selectedPRsForPost = prId;    
    }
  }

  async postPurchaseRequisitions() {
    try {
      if (this.selectedPRsForPost > 0) {
        let login = await this.sapLogin();
        if (login.status === 200) {
          let prInJson = await this.prSvc.getUnpostedPRWithDetailInJson(this.selectedPRsForPost) as string;
          let postedPR = await this.sapSvc.postPurchaseRequisition(prInJson);
          if (postedPR !== undefined) {
            let prNo = (postedPR.body as ISapPurchaseRequisition).DocNum;
            if (prNo > 0 && this.selectedPRsForPost > 0) {
              await this.UpdatePRNumber(this.selectedPRsForPost, prNo);              
              console.log(`Purchase Requisitions with ID:${this.selectedPRsForPost} was posted successfully.`);
              this.toastrAlert.success(`Purchase Requisitions with ID:${this.selectedPRsForPost} was posted successfully.`, "Purchase Requisition", { timeOut: 3000 });
              this.selectedPRsForPost = 0;
              this.LoadPRs();
            }
          }
        }
      }
      else {
        console.log("No unposted Purchase Requisition was found!!!")
        this.toastrAlert.info("No Purchase Requisition was selected!!!", "Purchase Requisition", { timeOut: 3000 });
      }
    } catch (error) {
      console.log(error);
    }
    finally {
      this.sapLogout();
    }
  }
}
