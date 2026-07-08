import { Component, Renderer2 } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { BranchLogic, BusinessPartnerLogic, CurrencyCodeLogic, ItemLogic, PaymentTermLogic, PurchaseRequisitionLogic, SeriesLogic, UDFLogic, VATGroupLogic, WarehouseLogic } from 'src/app/common/BizLogics';
import { PermissionTypes } from 'src/app/common/Enums';
import { GlobalFuncs } from 'src/app/common/GlobalFuncs';
import { IBranch, IBusinessPartner, ICurrencyCode, IItem, IPaymentTerm, IPurchaseRequisitionDetail, IPurchaseRequisition, ISapUserPermission, ISeries, IUDF, IUDFData, IVATGroup, IWarehouse } from 'src/app/shared/erp-models';
import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { NavigationService } from 'src/app/shared/navigation.service';
import { PurchaseRequisitionService } from 'src/app/shared/purchase-requisition.service';

@Component({
  selector: 'app-purchase-requisition',
  templateUrl: './purchase-requisition.component.html',
  styleUrls: ['./purchase-requisition.component.css']
})
export class PurchaseRequisitionComponent {
//PR default values
  prForm: any;
  OBJECT_CODE: number = 22;
  selectedBranchId = 0;
  alertHeaderText: string = 'Purchase Requisition';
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
  prIdForEdit: number = 0;
  isEdit = false;
  pageTitle = 'Purchase Requisition';
  titleColor = 'bg-success text-white';
  buttonColor = 'btn-success';
  buttonValue = 'Save';
  hideControl: string = '';
  isReadOrWritePermitted: boolean = false;
  isReadonlyPermitted: boolean = false;

  prUDFs: IUDF[] = [];
  prdUDFs: IUDF[] = [];
  listOfPRDUDFs: IUDF[][] = [];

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

  prDetailIdsRemoved: number[] = [];
  prHeaderUDFsRemoved: IUDFData[] = [];

  itemLogic: ItemLogic;
  branchLogic: BranchLogic;
  seriesLogic: SeriesLogic;
  businessPartnerLogic: BusinessPartnerLogic;
  paymentTermLogic: PaymentTermLogic;
  vatGroupLogic: VATGroupLogic;
  warehouseLogic: WarehouseLogic;
  currencyCodeLogic: CurrencyCodeLogic;
  purchaseRequisitionLogic: PurchaseRequisitionLogic;
  udfLogic: UDFLogic;

  constructor(
    private prSvc: PurchaseRequisitionService,
    private activeroute: ActivatedRoute,
    private navSvc: NavigationService,
    private toastrAlert: ToastrService,
    private renderer: Renderer2
  ) {

    this.itemLogic = new ItemLogic();
    this.branchLogic = new BranchLogic();
    this.businessPartnerLogic = new BusinessPartnerLogic();
    this.purchaseRequisitionLogic = new PurchaseRequisitionLogic();
    this.seriesLogic = new SeriesLogic();
    this.paymentTermLogic = new PaymentTermLogic();
    this.vatGroupLogic = new VATGroupLogic();
    this.warehouseLogic = new WarehouseLogic();
    this.currencyCodeLogic = new CurrencyCodeLogic();
    this.udfLogic = new UDFLogic();
    this.prForm = this.purchaseRequisitionLogic.PurchaseRequisitionForm();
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
    //Loading user role permissions by Purchase Requisition objectcode
    let userPerm = this.prSvc.getUserRolePermissions(22).subscribe(async (res) => {

      //storing purchase requisition permissions
      let prPermissionsList = res as ISapUserPermission[];
      let prPermission = prPermissionsList.find(x => x.permissionId === 63)?.permissionType as number;

      if (prPermission === PermissionTypes.ReadOrWrite || prPermission === PermissionTypes.Readonly) {
        if (prPermission === PermissionTypes.ReadOrWrite)
          this.isReadOrWritePermitted = true;
        else this.isReadOrWritePermitted = false;

        if (prPermission === PermissionTypes.Readonly)
          this.isReadonlyPermitted = true;
        else this.isReadonlyPermitted = false;
      }

      if (this.isReadonlyPermitted || this.isReadOrWritePermitted) {
        this.series = await this.getSeries(prPermissionsList);

        setTimeout(async () => {
          if (this.series.length > 0) {
            let isPosted;
            let prId = this.getPurchaseRequisitionNumber();

            if (prId !== null) {
              isPosted = await this.prSvc.isSaleRequisitionPosted(prId);
              if (isPosted) {
                this.toastrAlert.info("Purchase Requisition which is already added into SAP Database and can't be Edited/Deleted.", this.alertHeaderText, { timeOut: 5000 });
                this.hideControl = 'd-none';
                this.pageTitle = 'Purchase Requisition (View Mode)';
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
            if (prId !== null) {
              if (!isPosted) {
                this.prIdForEdit = parseInt(prId!);
                this.pageTitle = 'Edit Purchase Requisition';
                this.titleColor = 'bg-warning text-dark';
                this.isEdit = true;
                this.buttonColor = 'btn-warning';
                this.buttonValue = 'Update';
              }
              else {
                this.preparePurchaseRequisitionForView();
              }
              this.preparePurchaseRequisitionForUpdate(prId);
            }
            userPerm.unsubscribe();
          }
          else {
            this.toastrAlert.info(
              'To generate this document, first define the numbering series in the Administration module.',
              this.alertHeaderText,
              { timeOut: 5000 }
            );
            this.navSvc.navigateToPurchaseRequisitionsList();
          }
        }, 2000);
      }
      else {
        this.toastrAlert.warning(
          'You don\'t have permissions to create or view "Purchase Requisition".',
          this.alertHeaderText,
          { timeOut: 3000 }
        );
        this.navSvc.navigateToPurchaseRequisitionsList();
      }
    });
  }

  preparePurchaseRequisitionForView() {
    for (let ctrl in this.prForm.controls as FormControl[])
      this.prForm.controls[ctrl].disable();

    let detailInterval = setInterval(() => {
      if (this.prForm.controls.Details.controls.length > 0) {
        for (let i = 0; i < this.prForm.controls.Details.controls.length; i++) {
          if (this.prForm.controls.Details.controls[i].controls !== undefined) {            
            for (let ctrl in this.prForm.controls.Details.controls[i].controls as FormControl[])
              this.prForm.controls.Details.controls[i].controls[ctrl].disable();
          }
          else console.log('now waiting for details controls[i] controls length.');
        } 
        clearInterval(detailInterval);       
      }
    }, 1000);
  }

  get prFormDetailControls() {
    return this.prForm.controls.Details.controls;
  }

  async loadUDFs() {    
    this.prUDFs = (await this.udfLogic.getUDFs('OPRQ', true)) as IUDF[];
    console.log('PRUDFs: ' + this.prUDFs.length);

    this.prUDFs.forEach((udf) => {
      this.prForm.controls.PRUDFs.addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
    });

    this.prdUDFs = (await this.udfLogic.getUDFs('PRQ1', false)) as IUDF[];
    console.log('PRDUDFs: ' + this.prdUDFs.length);
  }

  async getSeries(prPermissionsList: ISapUserPermission[]) {
    let seriesToReturn: ISeries[] = [];
    prPermissionsList.forEach(async (el) => {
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
    if (this.prForm.controls.Details.controls.length > 0) {
      this.prForm.controls.Series.setValue(this.selectedSeries);
      this.toastrAlert.error("Please remove all rows in PR Details before proceeding to change the series.", this.alertHeaderText, { timeOut: 5000 });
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

  getPurchaseRequisitionNumber() {
    return this.activeroute.snapshot.paramMap.get('prNo');
  }

  async preparePurchaseRequisitionForUpdate(prId: any) {
    this.prForm.controls.Details.removeAt(0);
    let pr = (await this.prSvc.GetSingle(prId)) as IPurchaseRequisition;
    if (pr != null) {
      this.prForm.controls.PRId.setValue(pr.prId);
      this.prForm.controls.PRNum.setValue(pr.prNum);
      this.prForm.controls.Series.setValue(pr.series);
      this.selectedSeries = pr.series;
      this.initItems(null);
      this.prForm.controls.VendorCode.setValue(pr.vendorCode);
      this.prForm.controls.VendorName.setValue(pr.vendorName);
      this.prForm.controls.PRDate.setValue(GlobalFuncs.formatDate(pr.prDate));
      this.prForm.controls.PRDeliveryDate.setValue(GlobalFuncs.formatDate(pr.prDeliveryDate));
      this.prForm.controls.PRType.setValue(pr.prType);
      this.prForm.controls.BranchId.setValue(pr.branchId);
      this.prForm.controls.BranchName.setValue(pr.branchName);
      this.prForm.controls.PaymentTermId.setValue(pr.paymentTermId);
      this.prForm.controls.PaymentTermName.setValue(pr.paymentTermName);
      this.prForm.controls.Comments.setValue(pr.comments);
      let headerUdfs = (await this.prSvc.GetHeaderUDFs(pr.prId)) as IUDFData[];

      headerUdfs.forEach((el) => {
        this.prForm.controls.PRUDFs.controls[el.aliasID].setValue(el.fieldVal);
      });

      ((await this.prSvc.GetPRDetail(pr.prId)) as IPurchaseRequisitionDetail[]).forEach((prDetail) => this.addNewItem(prDetail, null));
      this.prForm.controls.TotalPRAmount.setValue(pr.totalPRAmount.toLocaleString());
      this.prForm.controls.TotalPRTaxAmount.setValue(pr.totalPRTaxAmount.toLocaleString());
      this.prForm.controls.TotalPRAmountWithTax.setValue(pr.totalPRAmountWithTax.toLocaleString()
      );
    }
  }


  calculateQuantityNPrice(i: number) {
    let fg = this.prForm.controls.Details.controls[i] as FormGroup;

    let baleWeight = (fg.controls['PRDUDFs'] as FormGroup).controls['BailWeight'].value;
    let noOfBales = (fg.controls['PRDUDFs'] as FormGroup).controls['TotalBails'].value;
    (this.prForm.controls.Details.controls[i] as FormGroup).controls['Quantity'].setValue(baleWeight * noOfBales);

    let maundRate = (fg.controls['PRDUDFs'] as FormGroup).controls['MaundRt'].value;
    (this.prForm.controls.Details.controls[i] as FormGroup).controls['Price'].setValue(maundRate / 37.324);
    this.performCalculation(i);
  }

  async addNewItem(data: IPurchaseRequisitionDetail | null, index: number | null) {
    let ind = index === null ? 0 : index;
    ind = this.prForm.controls.Details.length;
    this.isItemValid = false;
    this.isTaxGroupValid = false;
    this.isWarehouseValid = false;

    let prd = this.purchaseRequisitionLogic.PurchaseRequisitionDetailForm();
    if (data !== null) {
      prd.controls.PRDetailId.setValue(data.prDetailId);
      prd.controls.PRId.setValue(data.prId);
      prd.controls.ItemCode.setValue(data.itemCode);
      prd.controls.ItemDescription.setValue(data.itemDescription);
      prd.controls.Quantity.setValue(data.quantity);
      prd.controls.Price.setValue(GlobalFuncs.setCurrencyFormat(data.price));
      prd.controls.TotalAmount.setValue(
        GlobalFuncs.setCurrencyFormat(data.totalAmount)
      );
      prd.controls.TaxGroupCode.setValue(data.taxGroupCode);
      prd.controls.TaxGroupName.setValue(data.taxGroupName);
      prd.controls.TaxRate.setValue(data.taxRate);
      prd.controls.TaxAmount.setValue(
        GlobalFuncs.setCurrencyFormat(data.taxAmount)
      );
      prd.controls.TotalAmountAfterTax.setValue(
        GlobalFuncs.setCurrencyFormat(data.totalAmountAfterTax)
      );
      prd.controls.WarehouseCode.setValue(data.warehouseCode);
      prd.controls.WarehouseName.setValue(data.warehouseName);

      if (this.isEdit) prd.controls.CurrencyCode.setValue(data.currencyCode);
      else prd.controls.CurrencyCode.setValue(this.selectedCurrency);

      this.prForm.controls.Details.push(prd);
      this.prdUDFs.forEach((udf) => {
        this.prForm.controls.Details.controls[ind].controls.PRDUDFs.addControl(
          `${udf.aliasID}`,
          new FormControl()
        );
      });

      let detailUdfs = (await this.prSvc.GetDetailUDFs(
        data.prDetailId
      )) as IUDFData[];
      detailUdfs.forEach((el) => {
        this.prForm.controls.Details.controls[ind].controls.PRDUDFs.controls[
          el.aliasID
        ].setValue(el.fieldVal);
      });
    } else {
      // var fg = new FormGroup({});
      // this.prdUDFs.forEach(udf => {
      //   fg.addControl(`${udf.aliasID}`, new FormControl());
      //   // this.prForm.controls.Details.controls[ind].controls.PRDUDFs.addControl(`${udf.aliasID}`, new FormControl());
      // });
      // prd.controls.PRDUDFs = fg;
      this.prForm.controls.Details.push(prd);

      // var fg = new FormGroup({});
      // this.prdUDFs.forEach(udf => {
      //   fg.addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
      //   // this.prForm.controls.Details.controls[0].controls.PRDUDFs.controls[0].addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
      // });
      // this.prForm.controls.Details.controls[ind].controls.PRDUDFs.push(fg);      
      // let fg = new FormGroup({});
      this.prdUDFs.forEach((udf) => {
        // fg.addControl(`${udf.aliasID}`, new FormControl());
        this.prForm.controls.Details.controls[ind].controls.PRDUDFs.addControl(`${udf.aliasID}`, new FormControl());
      });
      // this.prForm.controls.Details.controls[ind].controls.PRDUDFs.push(fg);
    }

  }

  setCurrencyCode() {
    this.selectedCurrency = <string>(
      this.prForm.controls.HeaderCurrencyCode.value
    );
  }

  toggleHeaderContentTabDisplay() {
    if (this.tabContenttDisplay === 'display:none;')
      this.tabContenttDisplay = 'display:block;';
    else this.tabContenttDisplay = 'display:none;';
  }

  removeItem(index: any) {
    if (confirm('Do you want to remove?')) {
      let prDetailId =
        this.prForm.controls.Details.at(index).controls.PRDetailId.value!;
      this.prDetailIdsRemoved.push(prDetailId);
      this.prForm.controls.Details.removeAt(index);
      this.summarycalculation();
    }
  }

  isItemValid = false;
  getItemDetail(i: any) {
    let itemCode = this.prForm.controls.Details.at(i).controls.ItemCode.value;
    let item = this.items.find((x) => x.itemCode === itemCode) as IItem;
    if (GlobalFuncs.validateValue(item.itemDescription)) {
      this.prForm.controls.Details.at(i).controls.ItemDescription.setValue(
        item.itemDescription
      );
      this.isItemValid = true;
    } else this.isItemValid = false;
  }

  performCalculation(index: any) {
    let qty = this.prForm.controls.Details.at(index).controls.Quantity
      .value as number;
    let price = GlobalFuncs.setCurrencyFormat(
      this.prForm.controls.Details.at(index).controls.Price.value as number
    );
    if (qty > 0 && price > 0) {
      this.prForm.controls.Details.at(index).controls.TotalAmount.setValue(
        GlobalFuncs.setCurrencyFormat(qty * price)
      );
      let totalAmount = GlobalFuncs.setCurrencyFormat(
        this.prForm.controls.Details.at(index).controls.TotalAmount
          .value as number
      );
      if (totalAmount > 0) {
        let selectedTaxGroupName = this.prForm.controls.Details.at(index)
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
          this.prForm.controls.Details.at(index).controls.TaxRate.setValue(
            rate
          );
          this.prForm.controls.Details.at(index).controls.TaxAmount.setValue(
            taxAmount
          );
          this.prForm.controls.Details.at(
            index
          ).controls.TotalAmountAfterTax.setValue(totalAmount + taxAmount);
        }
      }
    }
    this.summarycalculation();
  }

  summarycalculation() {
    if (this.prForm.controls.Details.controls.length > 0) {
      let array = this.prForm.getRawValue().Details;
      let totalAmount = 0;
      let taxAmount = 0;
      array.forEach((x: any) => {
        totalAmount = (totalAmount + x.TotalAmount);
        taxAmount += x.TaxAmount;
      });
      this.prForm.controls.TotalPRAmount?.setValue(totalAmount.toLocaleString());
      this.prForm.controls.TotalPRTaxAmount?.setValue(taxAmount.toLocaleString());
      this.prForm.controls.TotalPRAmountWithTax?.setValue((totalAmount + taxAmount).toLocaleString());
    }
  }

  formatInput() {

    // this.product_price = this.product_price.replace(/\D/g, "")
    //   .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  }


  async SavePurchaseRequisition() {
    let totalAmount = this.prForm.controls.TotalPRAmount.value.split(",").join("");
    let totalTaxAmount = this.prForm.controls.TotalPRTaxAmount.value.split(",").join("");
    let totalNetAmount = this.prForm.controls.TotalPRAmountWithTax.value.split(",").join("");

    this.prForm.controls.TotalPRAmount.setValue(totalAmount);
    this.prForm.controls.TotalPRTaxAmount.setValue(totalTaxAmount);
    this.prForm.controls.TotalPRAmountWithTax.setValue(totalNetAmount);

    if (this.isReadOrWritePermitted) {
      // console.log(this.prForm.value); //Unable to send PRDetailId to WebApi Server
      this.setBranchId();
      if (this.prForm.valid) {
        if (this.isEdit) {
          // Deleting deteled records before Update
          this.prDetailIdsRemoved.forEach(async (prDetailId) => {
            await this.prSvc.DeletePurchaseRequisitionDetail(prDetailId);
          });
          // Update records after deleting
          let res = await this.prSvc.UpdatePurchaseRequisition(
            this.prIdForEdit,
            this.prForm.getRawValue()
          );
          if (res.status === 200) {
            this.toastrAlert.success(
              'Purchase Requisition was updated successfully.',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
            this.prDetailIdsRemoved = [];
            this.navSvc.navigateToPurchaseRequisitionsList();
          } else
            this.toastrAlert.warning(
              'Failed to update Purchase Requisition!',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
        } else {
          let res = await this.prSvc.SavePurchaseRequisition(this.prForm.getRawValue(), LocalStorageService.getSapDbName());
          console.log(res);
          if (res.status === 200) {
            this.toastrAlert.success(
              'Purchase Requisition was saved successfully.',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
            this.navSvc.navigateToPurchaseRequisitionsList();
          } else
            this.toastrAlert.warning(
              'Failed to save Purchase Requisition!',
              this.alertHeaderText,
              { timeOut: 3000 }
            );
        }
      } else {
        const controls = this.prForm.controls;
        for (const name in controls) {
          if (controls[name].invalid) {
            alert('invalid: ' + name);
            if (name === 'Details') {
              const detailfgs = this.prForm.controls['Details'].controls as FormGroup[];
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
        'You do not have enough permission to create or edit "Purchase Requisition".',
        this.alertHeaderText,
        { timeOut: 3000 }
      );
    }
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.prForm.controls;
    for (const name in controls)
      if (controls[name].invalid)
        invalid.push(name);
    return invalid;
  }

  isVendorValid = false;
  setVendorCode() {
    let vendorName = <string>this.prForm.controls.VendorName.value;
    let vendorCode = <string>(
      this.businessPartners.find((x) => x.bpName === vendorName)?.bpCode
    );

    if (!GlobalFuncs.validateValue(vendorCode)) this.isVendorValid = false;
    else {
      this.prForm.controls.VendorCode.setValue(vendorCode);
      this.isVendorValid = true;
    }
  }

  isUdfVendorValid = true;
  setUdfVendorCode() {
    let vendorName = <string>this.prForm.controls.PRUDFs.controls['Com1Code'].value;
    let vendorCode = <string>(
      this.businessPartners.find((x) => x.bpName === vendorName)?.bpCode
    );
    console.log(vendorName, vendorCode);
    if (!GlobalFuncs.validateValue(vendorCode)) this.isUdfVendorValid = false;
    else {
      this.prForm.controls.PRUDFs.controls['Com1Code'].setValue(vendorCode);
      this.prForm.controls.PRUDFs.controls['Com1Name'].setValue(vendorName);
      this.isUdfVendorValid = true;
    }
  }

  setBranchId() {
    let branchName: string = '';

    if (this.selectedBranchId === 19)
      branchName = 'Spinning';
    else if (this.selectedBranchId === 1)
      branchName = 'Life Style';

    this.prForm.controls.BranchId.setValue(this.selectedBranchId);
    this.prForm.controls.BranchName.setValue(branchName);
  }

  isPaymentTermValid = false;
  setPaymentTermId() {
    let paymentTermName = <string>this.prForm.controls.PaymentTermName.value;
    let paymentTermId = <number>(
      this.paymentTerms.find((x) => x.paymentTermName === paymentTermName)
        ?.paymentTermId
    );
    if (!GlobalFuncs.validateValue(paymentTermId))
      this.isPaymentTermValid = false;
    else {
      this.prForm.controls.PaymentTermId.setValue(paymentTermId);
      this.isPaymentTermValid = true;
    }
  }

  isTaxGroupValid = false;
  setTaxGroupCode(index: any) {
    let taxGroupName =
      this.prForm.controls.Details.controls.at(index)?.controls.TaxGroupName
        ?.value;
    let taxGroupCode = <string>(
      this.vatGroups.find((x) => x.taxGroupName === taxGroupName)?.taxGroupCode
    );
    if (!GlobalFuncs.validateValue(taxGroupName)) this.isTaxGroupValid = false;
    else {
      this.prForm.controls.Details.controls
        .at(index)
        ?.controls.TaxGroupCode?.setValue(taxGroupCode);
      this.isTaxGroupValid = true;
    }
  }

  isWarehouseValid = false;
  setWarehouseCode(index: any) {
    let warehouseName =
      this.prForm.controls.Details.controls.at(index)?.controls.WarehouseName
        ?.value;
    let warehouseCode = <string>(
      this.warehouses.find((x) => x.whsName === warehouseName)
        ?.whsCode
    );
    if (!GlobalFuncs.validateValue(warehouseCode))
      this.isWarehouseValid = false;
    else {
      this.prForm.controls.Details.controls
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

  // updateTextView(_obj:string){
  //   var num = getNumber(_obj.val());
  //   if(num==0){
  //     _obj.val('');
  //   }else{
  //     _obj.val(num.toLocaleString());
  //   }
  // }
  // getNumber(_str:string){
  //   var arr = _str.split('');
  //   var out = new Array();
  //   for(var cnt=0;cnt<arr.length;cnt++){
  //     if(isNaN(arr[cnt])==false){
  //       out.push(arr[cnt]);
  //     }
  //   }
  //   return Number(out.join(''));
  // }
  // $(document).ready(function(){
  //   $('input[type=text]').on('keyup',function(){
  //     updateTextView($(this));
  //   });
  // });
}
