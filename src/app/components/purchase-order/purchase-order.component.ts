import { PurchaseOrderService } from './../../shared/purchase-order.service';
import { FormControl, FormGroup } from '@angular/forms';
import { Component, OnInit, Renderer2 } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavigationService } from 'src/app/shared/navigation.service';
import { GlobalFuncs } from 'src/app/common/GlobalFuncs';
import { ToastrService } from 'ngx-toastr';
import { IBranch, IBusinessPartner, ICurrencyCode, ISeries, IItem, IPaymentTerm, IPurchaseOrder, IPurchaseOrderDetail, IUDF, IUDFData, IVATGroup, IWarehouse, ISapUserPermission, } from 'src/app/shared/erp-models';
import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { DatePipe } from '@angular/common';
import { PermissionTypes } from 'src/app/common/Enums';
import { BranchLogic, BusinessPartnerLogic, CurrencyCodeLogic, ItemLogic, PaymentTermLogic, SeriesLogic, PurchaseOrderLogic, UDFLogic, VATGroupLogic, WarehouseLogic } from 'src/app/common/BizLogics';
import { iif } from 'rxjs';

@Component({
  selector: 'app-purchase-order',
  templateUrl: './purchase-order.component.html',
  styleUrls: ['./purchase-order.component.css'],
  providers: [DatePipe]
})
export class PurchaseOrderComponent implements OnInit {


  //PO default values
  poForm: any;
  OBJECT_CODE: number = 22;
  selectedBranchId = 0;
  alertHeaderText: string = 'Purchase Order';
  modalHidden: boolean = true;
  businessPartnerPlaceHolder: string = '';
  branchPlaceHolder: string = '';
  paymentTermsPlaceHolder: string = '';
  itemsPlaceHolder: string = '';
  taxGroupsPlaceHolder: string = '';
  warehousesPlaceHolder: string = '';
  selectedSeries: number = 0;
  selectedCurrency = '';
  tabContenttDisplay = 'display:none;';
  poIdForEdit: number = 0;
  isEdit = false;
  pageTitle = 'Purchase Order';
  titleColor = 'bg-success text-white';
  buttonColor = 'btn-success';
  buttonValue = 'Save';
  hideControl: string = '';
  isReadOrWritePermitted: boolean = false;
  isReadonlyPermitted: boolean = false;

  poUDFs: IUDF[] = [];
  podUDFs: IUDF[] = [];
  listOfPODUDFs: IUDF[][] = [];

  series: ISeries[] = [];
  branches: IBranch[] = [];
  paymentTerms: IPaymentTerm[] = [];
  items: IItem[] = [];
  vatGroups: IVATGroup[] = [];
  warehouses: IWarehouse[] = [];
  currencyCodes: ICurrencyCode[] = [];
  businessPartners: IBusinessPartner[] = [];

  filteredPaymentTerms: IPaymentTerm[] = [];
  filteredItems: IItem[] = [];
  filteredVatGroups: IVATGroup[] = [];
  filteredWarehouses: IWarehouse[] = [];
  filteredCurrencyCodes: ICurrencyCode[] = [];
  filteredBusinessPartners: IBusinessPartner[] = [];

  poDetailIdsRemoved: number[] = [];
  poHeaderUDFsRemoved: IUDFData[] = [];

  itemLogic: ItemLogic;
  branchLogic: BranchLogic;
  seriesLogic: SeriesLogic;
  businessPartnerLogic: BusinessPartnerLogic;
  paymentTermLogic: PaymentTermLogic;
  vatGroupLogic: VATGroupLogic;
  warehouseLogic: WarehouseLogic;
  currencyCodeLogic: CurrencyCodeLogic;
  purchaseOrderLogic: PurchaseOrderLogic;
  udfLogic: UDFLogic;

  constructor(
    private poSvc: PurchaseOrderService,
    private activeroute: ActivatedRoute,
    private navSvc: NavigationService,
    private toastrAlert: ToastrService,
    private renderer: Renderer2
  ) {

    this.itemLogic = new ItemLogic();
    this.branchLogic = new BranchLogic();
    this.businessPartnerLogic = new BusinessPartnerLogic();
    this.purchaseOrderLogic = new PurchaseOrderLogic();
    this.seriesLogic = new SeriesLogic();
    this.paymentTermLogic = new PaymentTermLogic();
    this.vatGroupLogic = new VATGroupLogic();
    this.warehouseLogic = new WarehouseLogic();
    this.currencyCodeLogic = new CurrencyCodeLogic();
    this.udfLogic = new UDFLogic();
    this.poForm = this.purchaseOrderLogic.PurchaseOrderForm();
    this.selectedSeries = 126;
  }

  getSeriesGroupCode(permissionId: number): number {
    if (permissionId === 218)
      return 1;
    else if (permissionId === 219)
      return 2;
    else if (permissionId === 220)
      return 3;
    else if (permissionId === 221)
      return 4;
    else if (permissionId === 222)
      return 5;
    else if (permissionId === 223)
      return 6;
    else if (permissionId === 224)
      return 7;
    else if (permissionId === 225)
      return 8;
    else if (permissionId === 226)
      return 9;
    return 10;
  }

  async ngOnInit() {
    //Loading user role permissions by Purchase order objectcode
    let userPerm = this.poSvc.getUserRolePermissions(22).subscribe(async (res) => {

      //storing purchase order permissions
      let poPermissionsList = res as ISapUserPermission[];
      let poPermission = poPermissionsList.find(x => x.permissionId === 63)?.permissionType as number;

      if (poPermission === PermissionTypes.ReadOrWrite || poPermission === PermissionTypes.Readonly) {
        if (poPermission === PermissionTypes.ReadOrWrite)
          this.isReadOrWritePermitted = true;
        else this.isReadOrWritePermitted = false;

        if (poPermission === PermissionTypes.Readonly)
          this.isReadonlyPermitted = true;
        else this.isReadonlyPermitted = false;
      }

      if (this.isReadonlyPermitted || this.isReadOrWritePermitted) {
        this.series = await this.getSeries(poPermissionsList);

        setTimeout(async () => {
          if (this.series.length > 0) {
            let isPosted;
            let poId = this.getPurchaseOrderNumber();

            if (poId !== null) {
              isPosted = await this.poSvc.isSaleOrderPosted(poId);
              if (isPosted) {
                this.toastrAlert.info("Purchase Order which is already added into SAP Database and can't be Edited/Deleted.", this.alertHeaderText, { timeOut: 5000 });
                this.hideControl = 'd-none';
                this.pageTitle = 'Purchase Order (View Mode)';
                this.titleColor = 'bg-primary text-white';
              }
            }

            this.initItems(null);
            this.initBusinessPartners();
            await this.initBranches();
            this.initPaymentTerms();
            this.intiVatGroups();
            this.initWarehouses(null);
            this.initCurrencyCodes();
            await this.loadUDFs();

            //Preparation for Update
            if (poId !== null) {
              if (!isPosted) {
                this.poIdForEdit = parseInt(poId!);
                this.pageTitle = 'Edit Purchase Order';
                this.titleColor = 'bg-warning text-dark';
                this.isEdit = true;
                this.buttonColor = 'btn-warning';
                this.buttonValue = 'Update';
              }
              else {
                this.preparePurchaseOrderForView();
              }
              this.preparePurchaseOrderForUpdate(poId);
            }
            userPerm.unsubscribe();
          }
          else {
            this.toastrAlert.info(
              'To generate this document, first define the numbering series in the Administration module.',
              this.alertHeaderText,
              { timeOut: 5000 }
            );
            this.navSvc.navigateToPurchaseOrdersList();
          }
        }, 2000);
      }
      else {
        this.toastrAlert.warning(
          'You don\'t have permissions to create or view "Purchase Order".',
          this.alertHeaderText,
          { timeOut: 3000 }
        );
        this.navSvc.navigateToPurchaseOrdersList();
      }
    });
  }

  preparePurchaseOrderForView() {
    for (let ctrl in this.poForm.controls as FormControl[])
      this.poForm.controls[ctrl].disable();

    let detailInterval = setInterval(() => {
      if (this.poForm.controls.Details.controls.length > 0) {
        for (let i = 0; i < this.poForm.controls.Details.controls.length; i++) {
          if (this.poForm.controls.Details.controls[i].controls !== undefined) {            
            for (let ctrl in this.poForm.controls.Details.controls[i].controls as FormControl[])
              this.poForm.controls.Details.controls[i].controls[ctrl].disable();
          }
          else console.log('now waiting for details controls[i] controls length.');
        } 
        clearInterval(detailInterval);       
      }
    }, 1000);
  }

  get poFormDetailControls() {
    return this.poForm.controls.Details.controls;
  }

  async loadUDFs() {    
    this.poUDFs = (await this.udfLogic.getUDFs('OPOR', true)) as IUDF[];
    console.log('POUDFs: ' + this.poUDFs.length);

    this.poUDFs.forEach((udf) => {
      this.poForm.controls.POUDFs.addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
    });

    this.podUDFs = (await this.udfLogic.getUDFs('POR1', false)) as IUDF[];
    console.log('PODUDFs: ' + this.podUDFs.length);
  }

  async getSeries(poPermissionsList: ISapUserPermission[]) {
    let seriesToReturn: ISeries[] = [];
    poPermissionsList.forEach(async (el) => {
      if (el.permissionId >= 218 && el.permissionId <= 227) {
        if (el.permissionType < 3) {
          let tempSeries = await this.seriesLogic.getAllSeries('22', LocalStorageService.getBranchId()!, this.getSeriesGroupCode(el.permissionId)) as ISeries[];
          if (tempSeries.length > 0) {
            tempSeries.forEach((srs) => {
              seriesToReturn.push(srs);
            });
          }
        }
      }
    });
    return seriesToReturn;
  }

  async initItems(event: any) {
    if (event !== null)
      this.selectedSeries = event.target.value;
    this.items = await this.itemLogic.getItemsBySeries(this.selectedSeries);
    this.itemsPlaceHolder = this.itemLogic.getItemPlaceHolder(this.items);
  }

  isDetailExists() {
    if (this.poForm.controls.Details.controls.length > 0) {
      this.poForm.controls.Series.setValue(this.selectedSeries);
      this.toastrAlert.error("Please remove all rows in PO Details before proceeding to change the series.", this.alertHeaderText, { timeOut: 5000 });
    }
  }

  async initWarehouses(event: any) {
    if (event !== null) {
      let itemCode: string = event.target.value;
      if (itemCode !== null && itemCode !== '') {
        this.warehouses = await this.warehouseLogic.getAllWarehousesByItemCode(this.selectedBranchId, itemCode);
        this.warehousesPlaceHolder = await this.warehouseLogic.getWarehousePlaceHolder(this.warehouses);
      }
    }
  }

  async initBusinessPartners() {
    let series = '0';
    if (LocalStorageService.getSapDbName() === '10 SPN_LIVE')
      series = '149'
    this.businessPartners = await this.businessPartnerLogic.getAllBusinessPartners(series, 'S');
    this.businessPartnerPlaceHolder = this.businessPartnerLogic.getBusinessPartnerPlaceHolder(this.businessPartners);
  }

  async initBranches() {
    this.branches = await this.branchLogic.getAllBranches();
    this.branchPlaceHolder = this.branchLogic.getBranchPlaceHolder(this.branches);

    let branchId: string | null = LocalStorageService.getBranchId();
    if (branchId !== null)
      this.selectedBranchId = parseInt(branchId);
    else this.selectedBranchId = this.branchLogic.getSelectedBranchId(this.branches);
  }

  async initPaymentTerms() {
    this.paymentTerms = await this.paymentTermLogic.getAllPaymentTerms();
    this.paymentTermsPlaceHolder = this.paymentTermLogic.getPaymentTermPlaceHolder(this.paymentTerms);
  }

  async intiVatGroups() {
    this.vatGroups = await this.vatGroupLogic.getAllVatGroups('I');
    this.taxGroupsPlaceHolder = this.vatGroupLogic.getVatGroupPlaceHolder(
      this.vatGroups
    );
  }

  async initCurrencyCodes() {
    this.currencyCodes = await this.currencyCodeLogic.getAllCurrencyCodes();
    this.setCurrencyCode();
  }

  getPurchaseOrderNumber() {
    return this.activeroute.snapshot.paramMap.get('poNo');
  }

  async preparePurchaseOrderForUpdate(poId: any) {
    this.poForm.controls.Details.removeAt(0);
    let po = (await this.poSvc.GetSingle(poId)) as IPurchaseOrder;
    if (po != null) {
      this.poForm.controls.POId.setValue(po.poId);
      this.poForm.controls.PONum.setValue(po.poNum);
      this.poForm.controls.Series.setValue(po.series);
      this.selectedSeries = po.series;
      this.initItems(null);
      this.poForm.controls.VendorCode.setValue(po.vendorCode);
      this.poForm.controls.VendorName.setValue(po.vendorName);
      this.poForm.controls.PODate.setValue(GlobalFuncs.formatDate(po.poDate));
      this.poForm.controls.PODeliveryDate.setValue(GlobalFuncs.formatDate(po.poDeliveryDate));
      this.poForm.controls.POType.setValue(po.poType);
      this.poForm.controls.BranchId.setValue(po.branchId);
      this.poForm.controls.BranchName.setValue(po.branchName);
      this.poForm.controls.PaymentTermId.setValue(po.paymentTermId);
      this.poForm.controls.PaymentTermName.setValue(po.paymentTermName);
      this.poForm.controls.Comments.setValue(po.comments);
      let headerUdfs = (await this.poSvc.GetHeaderUDFs(po.poId)) as IUDFData[];

      headerUdfs.forEach((el) => {
        this.poForm.controls.POUDFs.controls[el.aliasID].setValue(el.fieldVal);
      });

      ((await this.poSvc.GetPODetail(po.poId)) as IPurchaseOrderDetail[]).forEach((poDetail) => this.addNewItem(poDetail, null));
      this.poForm.controls.TotalPOAmount.setValue(po.totalPOAmount.toLocaleString());
      this.poForm.controls.TotalPOTaxAmount.setValue(po.totalPOTaxAmount.toLocaleString());
      this.poForm.controls.TotalPOAmountWithTax.setValue(po.totalPOAmountWithTax.toLocaleString()
      );
    }
  }


  calculateQuantityNPrice(i: number) {
    let fg = this.poForm.controls.Details.controls[i] as FormGroup;

    let baleWeight = (fg.controls['PODUDFs'] as FormGroup).controls['BailWeight'].value;
    let noOfBales = (fg.controls['PODUDFs'] as FormGroup).controls['TotalBails'].value;
    (this.poForm.controls.Details.controls[i] as FormGroup).controls['Quantity'].setValue(baleWeight * noOfBales);

    let maundRate = (fg.controls['PODUDFs'] as FormGroup).controls['MaundRt'].value;
    (this.poForm.controls.Details.controls[i] as FormGroup).controls['Price'].setValue(maundRate / 37.324);
    this.performCalculation(i);
  }

  async addNewItem(data: IPurchaseOrderDetail | null, index: number | null) {
    let ind = index === null ? 0 : index;
    ind = this.poForm.controls.Details.length;
    this.isItemValid = false;
    this.isTaxGroupValid = false;
    this.isWarehouseValid = false;

    let pod = this.purchaseOrderLogic.PurchaseOrderDetailForm();
    if (data !== null) {
      pod.controls.PODetailId.setValue(data.poDetailId);
      pod.controls.POId.setValue(data.poId);
      pod.controls.ItemCode.setValue(data.itemCode);
      pod.controls.ItemDescription.setValue(data.itemDescription);
      pod.controls.Quantity.setValue(data.quantity);
      pod.controls.Price.setValue(GlobalFuncs.setCurrencyFormat(data.price));
      pod.controls.TotalAmount.setValue(
        GlobalFuncs.setCurrencyFormat(data.totalAmount)
      );
      pod.controls.TaxGroupCode.setValue(data.taxGroupCode);
      pod.controls.TaxGroupName.setValue(data.taxGroupName);
      pod.controls.TaxRate.setValue(data.taxRate);
      pod.controls.TaxAmount.setValue(
        GlobalFuncs.setCurrencyFormat(data.taxAmount)
      );
      pod.controls.TotalAmountAfterTax.setValue(
        GlobalFuncs.setCurrencyFormat(data.totalAmountAfterTax)
      );
      pod.controls.WarehouseCode.setValue(data.warehouseCode);
      pod.controls.WarehouseName.setValue(data.warehouseName);

      if (this.isEdit) pod.controls.CurrencyCode.setValue(data.currencyCode);
      else pod.controls.CurrencyCode.setValue(this.selectedCurrency);

      this.poForm.controls.Details.push(pod);
      this.podUDFs.forEach((udf) => {
        this.poForm.controls.Details.controls[ind].controls.PODUDFs.addControl(
          `${udf.aliasID}`,
          new FormControl()
        );
      });

      let detailUdfs = (await this.poSvc.GetDetailUDFs(
        data.poDetailId
      )) as IUDFData[];
      detailUdfs.forEach((el) => {
        this.poForm.controls.Details.controls[ind].controls.PODUDFs.controls[
          el.aliasID
        ].setValue(el.fieldVal);
      });
    } else {
      // var fg = new FormGroup({});
      // this.podUDFs.forEach(udf => {
      //   fg.addControl(`${udf.aliasID}`, new FormControl());
      //   // this.poForm.controls.Details.controls[ind].controls.PODUDFs.addControl(`${udf.aliasID}`, new FormControl());
      // });
      // pod.controls.PODUDFs = fg;
      this.poForm.controls.Details.push(pod);

      // var fg = new FormGroup({});
      // this.podUDFs.forEach(udf => {
      //   fg.addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
      //   // this.poForm.controls.Details.controls[0].controls.PODUDFs.controls[0].addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
      // });
      // this.poForm.controls.Details.controls[ind].controls.PODUDFs.push(fg);      
      // let fg = new FormGroup({});
      this.podUDFs.forEach((udf) => {
        // fg.addControl(`${udf.aliasID}`, new FormControl());
        this.poForm.controls.Details.controls[ind].controls.PODUDFs.addControl(`${udf.aliasID}`, new FormControl());
      });
      // this.poForm.controls.Details.controls[ind].controls.PODUDFs.push(fg);
    }

  }

  setCurrencyCode() {
    this.selectedCurrency = <string>(
      this.poForm.controls.HeaderCurrencyCode.value
    );
  }

  toggleHeaderContentTabDisplay() {
    if (this.tabContenttDisplay === 'display:none;')
      this.tabContenttDisplay = 'display:block;';
    else this.tabContenttDisplay = 'display:none;';
  }

  removeItem(index: any) {
    if (confirm('Do you want to remove?')) {
      let poDetailId =
        this.poForm.controls.Details.at(index).controls.PODetailId.value!;
      this.poDetailIdsRemoved.push(poDetailId);
      this.poForm.controls.Details.removeAt(index);
      this.summarycalculation();
    }
  }

  isItemValid = false;
  getItemDetail(i: any) {
    let itemCode = this.poForm.controls.Details.at(i).controls.ItemCode.value;
    let item = this.items.find((x) => x.itemCode === itemCode) as IItem;
    if (GlobalFuncs.validateValue(item.itemDescription)) {
      this.poForm.controls.Details.at(i).controls.ItemDescription.setValue(
        item.itemDescription
      );
      this.isItemValid = true;
    } else this.isItemValid = false;
  }

  performCalculation(index: any) {
    let qty = this.poForm.controls.Details.at(index).controls.Quantity
      .value as number;
    let price = GlobalFuncs.setCurrencyFormat(
      this.poForm.controls.Details.at(index).controls.Price.value as number
    );
    if (qty > 0 && price > 0) {
      this.poForm.controls.Details.at(index).controls.TotalAmount.setValue(
        GlobalFuncs.setCurrencyFormat(qty * price)
      );
      let totalAmount = GlobalFuncs.setCurrencyFormat(
        this.poForm.controls.Details.at(index).controls.TotalAmount
          .value as number
      );
      if (totalAmount > 0) {
        let selectedTaxGroupName = this.poForm.controls.Details.at(index)
          .controls.TaxGroupName.value as string;
        let selectedTaxGroupCode = this.vatGroups.find(
          (x) => x.taxGroupName == selectedTaxGroupName
        )?.taxGroupCode;
        if (selectedTaxGroupName !== '') {
          let taxGroup = this.vatGroups.find(
            (x) => x.taxGroupCode === selectedTaxGroupCode
          ) as IVATGroup;
          const rate = taxGroup.taxGroupRate;
          const taxAmount = GlobalFuncs.setCurrencyFormat(
            (totalAmount / 100) * rate
          );
          this.poForm.controls.Details.at(index).controls.TaxRate.setValue(
            rate
          );
          this.poForm.controls.Details.at(index).controls.TaxAmount.setValue(
            taxAmount
          );
          this.poForm.controls.Details.at(
            index
          ).controls.TotalAmountAfterTax.setValue(totalAmount + taxAmount);
        }
      }
    }
    this.summarycalculation();
  }

  summarycalculation() {
    if (this.poForm.controls.Details.controls.length > 0) {
      let array = this.poForm.getRawValue().Details;
      let totalAmount = 0;
      let taxAmount = 0;
      array.forEach((x: any) => {
        totalAmount = (totalAmount + x.TotalAmount);
        taxAmount += x.TaxAmount;
      });
      this.poForm.controls.TotalPOAmount?.setValue(totalAmount.toLocaleString());
      this.poForm.controls.TotalPOTaxAmount?.setValue(taxAmount.toLocaleString());
      this.poForm.controls.TotalPOAmountWithTax?.setValue((totalAmount + taxAmount).toLocaleString());
    }
  }

  formatInput() {

    // this.product_price = this.product_price.replace(/\D/g, "")
    //   .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  }


  async SavePurchaseOrder() {
    let totalAmount = this.poForm.controls.TotalPOAmount.value.split(",").join("");
    let totalTaxAmount = this.poForm.controls.TotalPOTaxAmount.value.split(",").join("");
    let totalNetAmount = this.poForm.controls.TotalPOAmountWithTax.value.split(",").join("");

    this.poForm.controls.TotalPOAmount.setValue(totalAmount);
    this.poForm.controls.TotalPOTaxAmount.setValue(totalTaxAmount);
    this.poForm.controls.TotalPOAmountWithTax.setValue(totalNetAmount);

    if (this.isReadOrWritePermitted) {
      // console.log(this.poForm.value); //Unable to send PODetailId to WebApi Server
      this.setBranchId();
      if (this.poForm.valid) {
        if (this.isEdit) {
          // Deleting deteled records before Update
          this.poDetailIdsRemoved.forEach(async (poDetailId) => {
            await this.poSvc.DeletePurchaseOrderDetail(poDetailId);
          });
          // Update records after deleting
          let res = await this.poSvc.UpdatePurchaseOrder(
            this.poIdForEdit,
            this.poForm.getRawValue()
          );
          if (res.status === 200) {
            this.toastrAlert.success(
              'Purchase Order was updated successfully.',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
            this.poDetailIdsRemoved = [];
            this.navSvc.navigateToPurchaseOrdersList();
          } else
            this.toastrAlert.warning(
              'Failed to update Purchase Order!',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
        } else {
          let res = await this.poSvc.SavePurchaseOrder(this.poForm.getRawValue(), LocalStorageService.getSapDbName());
          console.log(res);
          if (res.status === 200) {
            this.toastrAlert.success(
              'Purchase Order was saved successfully.',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
            this.navSvc.navigateToPurchaseOrdersList();
          } else
            this.toastrAlert.warning(
              'Failed to save Purchase Order!',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
        }
      } else {
        const controls = this.poForm.controls;
        for (const name in controls) {
          if (controls[name].invalid) {
            alert('invalid: ' + name);
            if (name === 'Details') {
              const detailfgs = this.poForm.controls['Details'].controls as FormGroup[];
              let fgcontrolscount: number = 0;
              detailfgs.forEach((fg) => {
                let fgcontrols = fg.controls;
                for (const fgctrl in fgcontrols) {
                  if (fgcontrols[fgctrl].invalid) {
                    alert('Line Item # ' + (fgcontrolscount + 1) + ' ' + fgctrl + ' is not valid.');
                    fgcontrolscount = fgcontrolscount + 1
                  }
                }
              });
            }
          }
        }
      }
    }
    else {
      this.toastrAlert.warning(
        'You do not have enough permission to create or edit "Purchase Order".',
        this.alertHeaderText,
        { timeOut: 3000 }
      );
    }
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.poForm.controls;
    for (const name in controls)
      if (controls[name].invalid)
        invalid.push(name);
    return invalid;
  }

  isVendorValid = false;
  setVendorCode() {
    let vendorName = <string>this.poForm.controls.VendorName.value;
    let vendorCode = <string>(
      this.businessPartners.find((x) => x.bpName === vendorName)?.bpCode
    );

    if (!GlobalFuncs.validateValue(vendorCode)) this.isVendorValid = false;
    else {
      this.poForm.controls.VendorCode.setValue(vendorCode);
      this.isVendorValid = true;
    }
  }

  isUdfVendorValid = true;
  setUdfVendorCode() {
    let vendorName = <string>this.poForm.controls.POUDFs.controls['Com1Code'].value;
    let vendorCode = <string>(
      this.businessPartners.find((x) => x.bpName === vendorName)?.bpCode
    );
    
    if (!GlobalFuncs.validateValue(vendorCode)) this.isUdfVendorValid = false;
    else {
      this.poForm.controls.POUDFs.controls['Com1Code'].setValue(vendorCode);
      this.poForm.controls.POUDFs.controls['Com1Name'].setValue(vendorName);
      this.isUdfVendorValid = true;
    }
  }

  setBranchId() {
    let branchName: string = '';

    if (this.selectedBranchId === 19)
      branchName = 'Spinning';
    else if (this.selectedBranchId === 1)
      branchName = 'Life Style';

    this.poForm.controls.BranchId.setValue(this.selectedBranchId);
    this.poForm.controls.BranchName.setValue(branchName);
  }

  isPaymentTermValid = false;
  setPaymentTermId() {
    let paymentTermName = <string>this.poForm.controls.PaymentTermName.value;
    let paymentTermId = <number>(
      this.paymentTerms.find((x) => x.paymentTermName === paymentTermName)
        ?.paymentTermId
    );
    if (!GlobalFuncs.validateValue(paymentTermId))
      this.isPaymentTermValid = false;
    else {
      this.poForm.controls.PaymentTermId.setValue(paymentTermId);
      this.isPaymentTermValid = true;
    }
  }

  isTaxGroupValid = false;
  setTaxGroupCode(index: any) {
    let taxGroupName =
      this.poForm.controls.Details.controls.at(index)?.controls.TaxGroupName
        ?.value;
    let taxGroupCode = <string>(
      this.vatGroups.find((x) => x.taxGroupName === taxGroupName)?.taxGroupCode
    );
    if (!GlobalFuncs.validateValue(taxGroupName)) this.isTaxGroupValid = false;
    else {
      this.poForm.controls.Details.controls
        .at(index)
        ?.controls.TaxGroupCode?.setValue(taxGroupCode);
      this.isTaxGroupValid = true;
    }
  }

  isWarehouseValid = false;
  setWarehouseCode(index: any) {
    let warehouseName =
      this.poForm.controls.Details.controls.at(index)?.controls.WarehouseName
        ?.value;
    let warehouseCode = <string>(
      this.warehouses.find((x) => x.whsName === warehouseName)
        ?.whsCode
    );
    if (!GlobalFuncs.validateValue(warehouseCode))
      this.isWarehouseValid = false;
    else {
      this.poForm.controls.Details.controls
        .at(index)
        ?.controls.WarehouseCode?.setValue(warehouseCode);
      this.isWarehouseValid = true;
    }
  }

  sendBusinessPartnerData(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    let searchValues: string[] = text.split(' ');
    if (searchValues.length > 1) {
      searchValues.forEach(val => {
        let filteredBusinessPartners = this.businessPartners.filter((x) => x.bpName.toLowerCase().includes(val) || x.bpCode.toLowerCase().includes(val)) as IBusinessPartner[];
        filteredBusinessPartners.forEach(el => {
          if (this.filteredBusinessPartners.find((y) => y.bpName === el.bpName) === undefined) {
            let obj: IBusinessPartner = {
              bpCode: el.bpCode,
              bpName: el.bpName,
              bpType: el.bpType,
              currency: el.currency,
              country: el.country
            };
            this.filteredBusinessPartners.push(obj);
          }
        });
      });
    }
    else this.filteredBusinessPartners = this.businessPartners.filter((x) => x.bpCode.toLowerCase().includes(text) || x.bpName.toLowerCase().includes(text));
    this.filteredBusinessPartners.sort((a, b) => (a.bpName < b.bpName ? -1 : 1)) as IBusinessPartner[];
  }

  filterItems(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    if (text != "") {
      let searchValues: string[] = text.split(' ');
      if (searchValues.length > 1) {
        searchValues.forEach(val => {
          let filteredItms = this.items.filter((x) => x.itemDescription.toLowerCase().includes(val) || x.itemCode.toLowerCase().includes(val)) as IItem[];
          filteredItms.forEach(el => {
            if (this.filteredItems.find((y) => y.itemCode === el.itemCode) === undefined) {
              let itm: IItem = {
                itemCode: el.itemCode,
                itemDescription: el.itemDescription,
                dfltWH:el.dfltWH,
                ugpEntry: el.ugpEntry
              };
              this.filteredItems.push(itm);
            }
          });
        });
      }
      else this.filteredItems = this.items.filter((x) => x.itemDescription.toLowerCase().includes(text) || x.itemCode.toLowerCase().includes(text));
      if (this.filterItems.length > 1)
        this.filteredItems.sort((a, b) => (a.itemCode < b.itemCode ? -1 : 1)) as IItem[];
    }
  }

  sendPaymentTermData(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    let searchValues: string[] = text.split(' ');
    if (searchValues.length > 1) {
      searchValues.forEach(val => {
        let filteredPaymentTerms = this.paymentTerms.filter((x) => x.paymentTermName != null && x.paymentTermName.toLowerCase().includes(val) || x.paymentTermName.toLowerCase().includes(val)) as IPaymentTerm[];
        filteredPaymentTerms.forEach(el => {
          if (this.filteredPaymentTerms.find((y) => y.paymentTermName === el.paymentTermName) === undefined) {
            let obj: IPaymentTerm = {
              paymentTermId: el.paymentTermId,
              paymentTermName: el.paymentTermName
            };
            this.filteredPaymentTerms.push(obj);
          }
        });
      });
    }
    else this.filteredPaymentTerms = this.paymentTerms.filter((x) => x.paymentTermName.toLowerCase().includes(text) || x.paymentTermName.toLowerCase().includes(text));
    this.filteredPaymentTerms.sort((a, b) => (a.paymentTermName < b.paymentTermName ? -1 : 1)) as IPaymentTerm[];
  }

  sendTaxGroupData(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    let searchValues: string[] = text.split(' ');
    if (searchValues.length > 1) {
      searchValues.forEach(val => {
        let filteredObj = this.vatGroups.filter((x) => x.taxGroupName != null && x.taxGroupName.toLowerCase().includes(val) || x.taxGroupCode.toLowerCase().includes(val)) as IVATGroup[];
        filteredObj.forEach(el => {
          if (this.filteredVatGroups.find((y) => y.taxGroupCode === el.taxGroupCode) === undefined) {
            let obj: IVATGroup = {
              taxGroupCode: el.taxGroupCode,
              taxGroupName: el.taxGroupName,
              taxGroupRate: el.taxGroupRate
            };
            this.filteredVatGroups.push(obj);
          }
        });
      });
    }
    else this.filteredVatGroups = this.vatGroups.filter((x) => x.taxGroupName.toLowerCase().includes(text) || x.taxGroupCode.toLowerCase().includes(text));
    this.filteredVatGroups.sort((a, b) => (a.taxGroupName < b.taxGroupName ? -1 : 1)) as IVATGroup[];
  }

  sendWarehouseData(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    let searchValues: string[] = text.split(' ');
    if (searchValues.length > 1) {
      searchValues.forEach(val => {
        let filteredObj = this.warehouses.filter((x) => x.whsName.toLowerCase().includes(val) || x.whsCode.toLowerCase().includes(val)) as IWarehouse[];
        filteredObj.forEach(el => {
          if (this.filteredWarehouses.find((y) => y.whsCode === el.whsCode) === undefined) {
            let obj: IWarehouse = {
              whsCode: el.whsCode,
              whsName: el.whsName
            };
            this.filteredWarehouses.push(obj);
          }
        });
      });
    }
    else this.filteredWarehouses = this.warehouses.filter((x) => x.whsName.toLowerCase().includes(text) || x.whsCode.toLowerCase().includes(text));
    this.filteredWarehouses.sort((a, b) => (a.whsName < b.whsName ? -1 : 1)) as IWarehouse[];
  }

  sendCurrencyCodeData(event: any) {
    this.filteredCurrencyCodes = this.currencyCodes
      .filter((x) =>
        x.currencyName
          .toLowerCase()
          .includes(event.target.value.trim().toLowerCase())
      )
      .sort((a, b) =>
        a.currencyName > b.currencyName ? -1 : 1
      ) as ICurrencyCode[];
    console.log('Currency Codes: ' + this.currencyCodes.length);
  }
}