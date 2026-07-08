import { PurchaseOrderService } from './../../shared/purchase-order.service';
import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { IPurchaseOrder, IPurchaseOrderDetail, ISapPurchaseOrder, ISapPurchaseOrderDetail } from 'src/app/shared/erp-models';
import { NavigationService } from 'src/app/shared/navigation.service';
import { SapService } from 'src/app/shared/sap.service';

@Component({
  selector: 'app-purchase-order-list',
  templateUrl: './purchase-order-list.component.html',
  styleUrls: ['./purchase-order-list.component.css']
})
export class PurchaseOrderListComponent {

  purchaseOrders: any;
  notPostedPOsList: IPurchaseOrder[] = [];
  notPostedPODetailsList: IPurchaseOrderDetail[] = [];
  sapPos: ISapPurchaseOrder[] = [];
  sapPods: ISapPurchaseOrderDetail[] = [];
  selectedPOsForPost: number = 0;

  constructor(private poSvc: PurchaseOrderService, private navSvc: NavigationService, private sapSvc: SapService, private toastrAlert: ToastrService) { }

  ngOnInit() {
    this.LoadPOs();
  }

  async LoadPOs() {
    this.purchaseOrders = await this.poSvc.GetAllPruchaseOrders() as IPurchaseOrder[];
    // let polist = setInterval(() => {
    //   if (poHeader.length == 0)
    // this.LoadPOs();
    //   else {
    // this.purchaseOrders = poHeader;
    //     clearInterval(polist);
    //   }
    // }, 1000);
  }

  async deletePO(id: any) {
    let isPosted = await this.poSvc.isSaleOrderPosted(id);
    if (!isPosted) {
      if (confirm('Do you really want to deleted selected PO?')) {
        let res = await this.poSvc.DeletePurchaseOrder(id);
        if (res.status === 200) {
          this.toastrAlert.success('Removed Successfully.', 'Purchase Order')
          await this.LoadPOs();
        } else this.toastrAlert.error('Failed to Remove.', 'Purchase Order');
      }
    }
    else this.toastrAlert.warning("Purchase Order already posted and can't be deleted.", "Purchase Order", { timeOut: 3000 });
  }

  async editPO(id: any) {
    let isPosted = await this.poSvc.isSaleOrderPosted(id);
    if (!isPosted)
      this.navSvc.navigateToPurchaseOrderFormWithPONo(id);
    else this.toastrAlert.warning("Purchase Order already posted and can't be edited.", "Purchase Order", { timeOut: 3000 });
  }
  async viewPO(id: any) {
    this.navSvc.navigateToPurchaseOrderFormWithPONo(id);
  }

  // async postPO(id: any) {
  //   try {
  //     let isPosted = await this.poSvc.isPurchaseOrderPosted(id);
  //     if (!isPosted) {
  //       let login = await this.sapLogin();
  //       if (login.status === 200) {
  //         if (id > 0) {
  //           let poInJson = await this.poSvc.getUnpostedPOWithDetailInJson(id);
  //           console.log(poInJson);
  //           let stringifiedResponse = JSON.stringify(poInJson);            
  //           let trimmedJson = stringifiedResponse.substring(1, stringifiedResponse.length - 1);
  //           let postedPO = await this.sapSvc.postPurchaseOrder(trimmedJson);
  //           if (postedPO !== undefined) {
  //             let poNo = (postedPO.body as ISapPurchaseOrder).DocNum;
  //             if (poNo > 0 && id > 0) {
  //               await this.UpdatePONumber(id, poNo);
  //               await this.sapLogout();
  //               console.log("Purchase Orders were posted successfully.");
  //               alert("Purchase Orders were posted successfully.");
  //               this.LoadPOs();
  //             }
  //           }
  //         }
  //         else {
  //           console.log("No unposted Purchase Order was found!!!")
  //           this.sapLogout();
  //         }
  //       }
  //       else this.toastrAlert.warning("Purchase Order already posted.", "Purchase Order", { timeOut: 5000 });
  //     }
  //   } catch (error) {
  //     console.log(error);
  //     this.sapLogout();
  //   }
  // }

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

  // async getAllPurchaseOrdersNotPosted() {
  //   let poIds: number[] = [];
  //   let pos = await this.poSvc.GetAllPruchaseOrdersNotPosted() as PurchaseOrder[]
  //   if (pos.length > 0)
  //     pos.forEach(element => poIds.push(element.poId));
  //   return poIds;
  // }

  async UpdatePONumber(poId: any, poNo: any) {
    let po = await this.poSvc.UpdatePONumber(poId, poNo);
    if (po.status === 200) {
      console.log('POID: ' + poId + " was successfully posted.");
      return true;
    }
    else {
      console.log(po.status);
      return false;
    }
  }

  addOrRemovePOId(poId: number) {
    // debugger;
    // if (this.selectedPOsForPost.length > 1)
    //   this.selectedPOsForPost.sort();

    if (poId > 0) {
      this.selectedPOsForPost = poId;
      // let poIdIndex = this.selectedPOsForPost.indexOf(poId);
      // if (poIdIndex < 0)
      //   this.selectedPOsForPost.push(poId);
      // else this.selectedPOsForPost.splice(poIdIndex, 1);
    }
  }

  // async postPurchaseOrders() {
  //   try {
  //     if (this.selectedPOsForPost.length > 0) {
  //       let login = await this.sapLogin();
  //       if (login.status === 200) {
  //         let index: number = 0;
  //         this.selectedPOsForPost.forEach(async id => {
  //           let poInJson = await this.poSvc.getUnpostedPOWithDetailInJson(id) as string;
  //           setTimeout(async () => {
  //             let postedPO = await this.sapSvc.postPurchaseOrder(poInJson);
  //             if (postedPO !== undefined) {
  //               let poNo = (postedPO.body as ISapPurchaseOrder).DocNum;
  //               if (poNo > 0 && id > 0) {
  //                 await this.UpdatePONumber(id, poNo);
  //                 if (this.selectedPOsForPost.length - 1 === index) {
  //                   this.sapLogout();
  //                   console.log(`Purchase Orders with ID:${id} was posted successfully.`);
  //                   this.toastrAlert.success(`Purchase Orders with ID:${id} was posted successfully.`, "Purchase Order", { timeOut: 3000 });
  //                   this.LoadPOs();
  //                   this.selectedPOsForPost = [];
  //                 }
  //               }
  //             }
  //             index++;
  //           }, 10000);
  //         });
  //       }
  //     }
  //     else {
  //       console.log("No unposted Purchase Order was found!!!")
  //       this.toastrAlert.info("No Purchase Order was selected!!!", "Purchase Order", { timeOut: 3000 });
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }

  // }

  async postPurchaseOrders() {
    try {
      if (this.selectedPOsForPost > 0) {
        let login = await this.sapLogin();
        if (login.status === 200) {
          let poInJson = await this.poSvc.getUnpostedPOWithDetailInJson(this.selectedPOsForPost) as string;
          let postedPO = await this.sapSvc.postPurchaseOrder(poInJson);
          if (postedPO !== undefined) {
            let poNo = (postedPO.body as ISapPurchaseOrder).DocNum;
            if (poNo > 0 && this.selectedPOsForPost > 0) {
              await this.UpdatePONumber(this.selectedPOsForPost, poNo);              
              console.log(`Purchase Orders with ID:${this.selectedPOsForPost} was posted successfully.`);
              this.toastrAlert.success(`Purchase Orders with ID:${this.selectedPOsForPost} was posted successfully.`, "Purchase Order", { timeOut: 3000 });
              this.selectedPOsForPost = 0;
              this.LoadPOs();
            }
          }
        }
      }
      else {
        console.log("No unposted Purchase Order was found!!!")
        this.toastrAlert.info("No Purchase Order was selected!!!", "Purchase Order", { timeOut: 3000 });
      }
    } catch (error) {
      console.log(error);
    }
    finally {
      this.sapLogout();
    }
  }

}