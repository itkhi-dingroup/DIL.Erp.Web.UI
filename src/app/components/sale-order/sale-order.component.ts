import { FormControl, FormGroup } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavigationService } from 'src/app/shared/navigation.service';
import { GlobalFuncs } from 'src/app/common/GlobalFuncs';
import { ToastrService } from 'ngx-toastr';
import { IBranch, IBusinessPartner, ICurrencyCode, ISeries, IItem, IPaymentTerm, ISaleOrder, ISaleOrderDetail, IUDF, IUDFData, IVATGroup, IWarehouse, ISapUserPermission, IShippingType, IUoM, IPackingCode, ISlpCode, } from 'src/app/shared/erp-models';
import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { PermissionTypes } from 'src/app/common/Enums';
import { BranchLogic, BusinessPartnerLogic, CurrencyCodeLogic, ItemLogic, PaymentTermLogic, SeriesLogic, SaleOrderLogic, UDFLogic, VATGroupLogic, WarehouseLogic, ShippingTypeLogic, UoMLogic, PackingCodeLogic, SlpCodeLogic } from 'src/app/common/BizLogics';
import { SaleOrderService } from 'src/app/shared/sale-order.service';

@Component({
  selector: 'app-sale-order',
  templateUrl: './sale-order.component.html',
  styleUrls: ['./sale-order.component.css']
})
export class SaleOrderComponent implements OnInit {
  //SO default values
  soForm: any;
  SAP_OBJECT_CODE: string = '17';
  SAP_PERM_CODE: number = 54;
  SAP_FORM_CODE: string = '139';
  selectedBranchId = 0;
  alertHeaderText: string = 'Sale Order';
  modalHidden: boolean = true;
  businessPartnerPlaceHolder: string = '';
  businessVendorPlaceHolder: string = '';
  branchPlaceHolder: string = '';
  paymentTermsPlaceHolder: string = '';
  itemsPlaceHolder: string = '';
  taxGroupsPlaceHolder: string = '';
  selectedSeries: number = 0;
  selectedCurrency = '';
  tabContenttDisplay = 'display:none;';
  soIdForEdit: number = 0;
  isEdit = false;
  pageTitle = 'Sale Order';
  titleColor = 'bg-success text-white';
  buttonColor = 'btn-success';
  buttonValue = 'Save';
  hideControl: string = '';
  isReadOrWritePermitted: boolean = false;
  isReadonlyPermitted: boolean = false;

  soUDFs: IUDF[] = [];
  sodUDFs: IUDF[] = [];
  listOfSODUDFs: IUDF[][] = [];

  series: ISeries[] = [];
  shippingTypes: IShippingType[] = [];
  slpCodes: ISlpCode[] = [];
  branches: IBranch[] = [];
  paymentTerms: IPaymentTerm[] = [];
  items: IItem[] = [];
  vatGroups: IVATGroup[] = [];
  warehouses: IWarehouse[] = [];
  currencyCodes: ICurrencyCode[] = [];
  businessPartners: IBusinessPartner[] = [];
  businessVendors: IBusinessPartner[] = [];

  filteredPaymentTerms: IPaymentTerm[] = [];
  filteredItems: IItem[] = [];
  filteredUoMs: IUoM[] = [];
  filteredVatGroups: IVATGroup[] = [];
  filteredWarehouses: IWarehouse[] = [];
  filteredCurrencyCodes: ICurrencyCode[] = [];
  filteredBusinessPartners: IBusinessPartner[] = [];
  filteredBusinessVendors: IBusinessPartner[] = [];
  filteredPackingCodes: IPackingCode[] = [];

  soDetailIdsRemoved: number[] = [];
  soHeaderUDFsRemoved: IUDFData[] = [];

  itemLogic: ItemLogic;
  branchLogic: BranchLogic;
  seriesLogic: SeriesLogic;
  shippingTypeLogic: ShippingTypeLogic;
  slpCodeLogic: SlpCodeLogic;
  businessPartnerLogic: BusinessPartnerLogic;
  paymentTermLogic: PaymentTermLogic;
  vatGroupLogic: VATGroupLogic;
  warehouseLogic: WarehouseLogic;
  currencyCodeLogic: CurrencyCodeLogic;
  saleOrderLogic: SaleOrderLogic;
  udfLogic: UDFLogic;
  uomLogic: UoMLogic;
  packingCodeLogic: PackingCodeLogic;

  constructor(
    private soSvc: SaleOrderService,
    private activeroute: ActivatedRoute,
    private navSvc: NavigationService,
    private toastrAlert: ToastrService,
  ) {

    this.itemLogic = new ItemLogic();
    this.branchLogic = new BranchLogic();
    this.businessPartnerLogic = new BusinessPartnerLogic();
    this.saleOrderLogic = new SaleOrderLogic();
    this.seriesLogic = new SeriesLogic();
    this.shippingTypeLogic = new ShippingTypeLogic();
    this.slpCodeLogic = new SlpCodeLogic();
    this.paymentTermLogic = new PaymentTermLogic();
    this.vatGroupLogic = new VATGroupLogic();
    this.warehouseLogic = new WarehouseLogic();
    this.currencyCodeLogic = new CurrencyCodeLogic();
    this.udfLogic = new UDFLogic();
    this.uomLogic = new UoMLogic();
    this.packingCodeLogic = new PackingCodeLogic();
    this.soForm = this.saleOrderLogic.SaleOrderForm();
    this.selectedSeries = 120;
    this.soForm.controls.Series.setValue(this.selectedSeries);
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
    //Loading user role permissions by Sale order objectcode
    let userPerm = this.soSvc.getUserRolePermissions(parseInt(this.SAP_OBJECT_CODE)).subscribe(async (res) => {

      //storing purchase order permissions
      let soPermissionsList = res as ISapUserPermission[];
      let soPermission = soPermissionsList.find(x => x.permissionId === this.SAP_PERM_CODE)?.permissionType as number;

      if (soPermission === PermissionTypes.ReadOrWrite || soPermission === PermissionTypes.Readonly) {
        if (soPermission === PermissionTypes.ReadOrWrite)
          this.isReadOrWritePermitted = true;
        else this.isReadOrWritePermitted = false;

        if (soPermission === PermissionTypes.Readonly)
          this.isReadonlyPermitted = true;
        else this.isReadonlyPermitted = false;
      }

      if (this.isReadonlyPermitted || this.isReadOrWritePermitted) {
        this.series = await this.getSeries(soPermissionsList);

        setTimeout(async () => {
          if (this.series.length > 0) {
            let isPosted;
            let soId = this.getSaleOrderNumber();

            if (soId !== null) {
              isPosted = await this.soSvc.isSaleOrderPosted(soId);
              if (isPosted) {
                this.toastrAlert.info("Sale Order which is already added into SAP Database and can't be Edited/Deleted.", this.alertHeaderText, { timeOut: 5000 });
                this.hideControl = 'd-none';
                this.pageTitle = 'Sale Order (View Mode)';
                this.titleColor = 'bg-primary text-white';
              }
            }

            await this.initBranches();
            this.initItems();
            this.initUoMs();
            this.initBusinessPartners();
            this.initBusinessVendors();
            this.initShippingTypes();
            this.initSlpCodes();
            this.initPaymentTerms();
            this.intiVatGroups();
            this.initWarehouses(null, -1);
            this.initCurrencyCodes();
            await this.loadUDFs();
            this.initPackingCodes();

            //Preparation for Update
            if (soId !== null) {
              if (!isPosted) {
                this.soIdForEdit = parseInt(soId!);
                this.pageTitle = 'Edit Sale Order';
                this.titleColor = 'bg-warning text-dark';
                this.isEdit = true;
                this.buttonColor = 'btn-warning';
                this.buttonValue = 'Update';
              }
              else {
                this.prepareSaleOrderForView();
              }
              this.prepareSaleOrderForUpdate(soId);
            }
            userPerm.unsubscribe();
          }
          else {
            this.toastrAlert.info(
              'To generate this document, first define the numbering series in the Administration module.',
              this.alertHeaderText,
              { timeOut: 5000 }
            );
            this.navSvc.navigateToSaleOrdersList();
          }
        }, 2000);
      }
      else {
        this.toastrAlert.warning(
          'You don\'t have permissions to create or view "Sale Order".',
          this.alertHeaderText,
          { timeOut: 3000 }
        );
        this.navSvc.navigateToSaleOrdersList();
      }
    });
  }

  ngAfterViewInit(){
    this.soForm.controls.SlpCode.setValue(-1);
  }

  async initPackingCodes() {
    this.filteredPackingCodes = await this.packingCodeLogic.getAllActiveSOPackingCodes();
  }

  prepareSaleOrderForView() {
    for (let ctrl in this.soForm.controls as FormControl[])
      this.soForm.controls[ctrl].disable();

    let detailInterval = setInterval(() => {
      if (this.soForm.controls.Details.controls.length > 0) {
        for (let i = 0; i < this.soForm.controls.Details.controls.length; i++) {
          if (this.soForm.controls.Details.controls[i].controls !== undefined) {
            for (let ctrl in this.soForm.controls.Details.controls[i].controls as FormControl[])
              this.soForm.controls.Details.controls[i].controls[ctrl].disable();
          }
          else console.log('now waiting for details controls[i] controls length.');
        }
        clearInterval(detailInterval);
      }
    }, 1000);
  }

  get soFormDetailControls() {
    return this.soForm.controls.Details.controls;
  }

  async loadUDFs() {   
    this.soUDFs = (await this.udfLogic.getUDFs('ORDR', true)) as IUDF[];
    console.log('SOUDFs: ' + this.soUDFs.length);

    this.soUDFs.forEach((udf) => {
      this.soForm.controls.SOUDFs.addControl(`${udf.aliasID}`, new FormControl(udf.dflt));
    });
 
    this.sodUDFs = (await this.udfLogic.getUDFs('RDR1', false)) as IUDF[];
    console.log('SODUDFs: ' + this.sodUDFs.length);
  }

  async getSeries(poPermissionsList: ISapUserPermission[]) {
    let seriesToReturn: ISeries[] = [];
    poPermissionsList.forEach(async (el) => {
      if (el.permissionId >= 218 && el.permissionId <= 227) {
        if (el.permissionType < 3) {
          let tempSeries = await this.seriesLogic.getAllSeries(this.SAP_OBJECT_CODE, LocalStorageService.getBranchId()!, this.getSeriesGroupCode(el.permissionId)) as ISeries[];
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

  isDetailExists() {
    if (this.soForm.controls.Details.controls.length > 0) {
      this.soForm.controls.Series.setValue(this.selectedSeries);
      this.toastrAlert.error("Please remove all rows in SO Details before proceeding to change the series.", this.alertHeaderText, { timeOut: 5000 });
    }
  }

  async initWarehouses(event: any, i: number) {
    if (event !== null) {
      let itemCode: string = event.target.value;
      if (itemCode !== null && itemCode !== '' && this.warehouses.length === 0)
        this.warehouses = await this.warehouseLogic.getAllWarehousesByItemCode(this.selectedBranchId, itemCode);

      await this.setUoMCode(itemCode, i);

      if (i >= 0) {
        let whint = setInterval(() => {
          if (this.warehouses.length > 0) {
            let item = this.items.find((x) => { return x.itemCode === itemCode }) as IItem;
            this.setWarehouseCodeItemWise(i, item.dfltWH);
            clearInterval(whint);
          }
        }, 500);
      }
    }
  }

  async setUoMCode(itmCode: string, i: number) {
    let itm = this.items.find(x => { return x.itemCode === itmCode }) as IItem;    
    this.soForm.controls.Details.controls.at(i)?.controls.UoMEntry?.setValue(itm.ugpEntry);
    let uomCode = await this.uomLogic.getUoMCodeByUoMEntry(itm.ugpEntry)
    this.soForm.controls.Details.controls.at(i)?.controls.UoMCode?.setValue(uomCode);
  }

  async initBusinessPartners() {
    this.businessPartners = await this.businessPartnerLogic.getAllBusinessPartners('0', 'C');
    this.businessPartners = this.businessPartners.filter((x) => x.bpCode.startsWith('SPC')) as IBusinessPartner[];
    this.businessPartnerPlaceHolder = this.businessPartnerLogic.getBusinessPartnerPlaceHolder(this.businessPartners);
  }

  async initBusinessVendors() {
    this.businessVendors = await this.businessPartnerLogic.getAllBusinessVendors('0', 'S');
    this.businessVendors = this.businessVendors.filter((x) => x.bpCode.startsWith('SPV')) as IBusinessPartner[];
    this.businessVendorPlaceHolder = this.businessPartnerLogic.getBusinessVendorPlaceHolder(this.businessVendors);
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
    this.vatGroups = await this.vatGroupLogic.getAllVatGroups('O');
    this.taxGroupsPlaceHolder = this.vatGroupLogic.getVatGroupPlaceHolder(this.vatGroups);
  }

  async initCurrencyCodes() {
    this.currencyCodes = await this.currencyCodeLogic.getAllCurrencyCodes();
    this.setCurrencyCode();
  }

  async initShippingTypes() {
    this.shippingTypes = await this.shippingTypeLogic.getAllShippingTypes();
  }

  async initSlpCodes() {
    this.slpCodes = await this.slpCodeLogic.getAllSlpCodes();
  }

  getSaleOrderNumber() {
    return this.activeroute.snapshot.paramMap.get('soNo');
  }

  async prepareSaleOrderForUpdate(soId: any) {
    this.soForm.controls.Details.removeAt(0);
    let so = (await this.soSvc.GetSingle(soId)) as ISaleOrder;
    if (so != null) {
      this.soForm.controls.SOId.setValue(so.soId);
      this.soForm.controls.SONum.setValue(so.soNum);
      this.soForm.controls.Series.setValue(so.series);
      this.selectedSeries = so.series;
      this.soForm.controls.VendorCode.setValue(so.vendorCode);
      this.soForm.controls.VendorName.setValue(so.vendorName);
      this.soForm.controls.SODate.setValue(GlobalFuncs.formatDate(so.soDate));
      this.soForm.controls.SODeliveryDate.setValue(GlobalFuncs.formatDate(so.soDeliveryDate));
      this.soForm.controls.SOType.setValue(so.soType);
      this.soForm.controls.BranchId.setValue(so.branchId);
      this.soForm.controls.BranchName.setValue(so.branchName);
      this.soForm.controls.PaymentTermId.setValue(so.paymentTermId);
      this.soForm.controls.PaymentTermName.setValue(so.paymentTermName);
      this.soForm.controls.ShippingType.setValue(so.shippingType);
      this.soForm.controls.NumAtCard.setValue(so.numAtCard);
      this.soForm.controls.SlpCode.setValue(so.slpCode);
      this.soForm.controls.Comments.setValue(so.comments);

      let headerUdfs = (await this.soSvc.GetHeaderUDFs(so.soId)) as IUDFData[];
      headerUdfs.forEach((el) => this.soForm.controls.SOUDFs.controls[el.aliasID].setValue(el.fieldVal));

      ((await this.soSvc.GetSODetail(so.soId)) as ISaleOrderDetail[]).forEach((poDetail) => { this.addNewItem(poDetail, null) });
      this.soForm.controls.TotalSOAmount.setValue(so.totalSOAmount.toLocaleString());
      this.soForm.controls.TotalSOTaxAmount.setValue(so.totalSOTaxAmount.toLocaleString());
      this.soForm.controls.TotalSOAmountWithTax.setValue(
        so.totalSOAmountWithTax.toLocaleString()
      );
    }
  }

  setUoMEntry(event: any, i: number) {
    if (event !== null) {
      let uomCode: string = event.target.value;
      let uomEntry = this.filteredUoMs.find((x) => { return x.uomCode == uomCode; })?.uomEntry;
      this.soForm.controls.Details.controls[i].controls.UoMEntry.setValue(uomEntry);
    }
  }

  async addNewItem(data: ISaleOrderDetail | null, index: number | null) {
    let ind = index === null ? 0 : index;
    ind = this.soForm.controls.Details.length;
    this.isItemValid = false;
    this.isTaxGroupValid = false;
    this.isWarehouseValid = false;

    let sod = this.saleOrderLogic.SaleOrderDetailForm();
    if (data !== null) {
      sod.controls.SODetailId.setValue(data.soDetailId);
      sod.controls.SOId.setValue(data.soId);
      sod.controls.ItemCode.setValue(data.itemCode);
      sod.controls.ItemDescription.setValue(data.itemDescription);
      sod.controls.UoMEntry.setValue(data.uoMEntry);
      sod.controls.UoMCode.setValue(data.uoMCode);
      sod.controls.Quantity.setValue(data.quantity);
      sod.controls.Price.setValue(GlobalFuncs.setCurrencyFormat(data.price));
      sod.controls.TotalAmount.setValue(
        GlobalFuncs.setCurrencyFormat(data.totalAmount)
      );
      sod.controls.TaxGroupCode.setValue(data.taxGroupCode);
      sod.controls.TaxGroupName.setValue(data.taxGroupName);
      sod.controls.TaxRate.setValue(data.taxRate);
      sod.controls.TaxAmount.setValue(
        GlobalFuncs.setCurrencyFormat(data.taxAmount)
      );
      sod.controls.TotalAmountAfterTax.setValue(
        GlobalFuncs.setCurrencyFormat(data.totalAmountAfterTax)
      );
      sod.controls.WarehouseCode.setValue(data.warehouseCode);
      sod.controls.WarehouseName.setValue(data.warehouseName);

      sod.controls.CurrencyCode.setValue(data.currencyCode);
      this.soForm.controls.HeaderCurrencyCode.setValue(data.currencyCode);

      this.soForm.controls.Details.push(sod);
      this.sodUDFs.forEach((udf) => {
        this.soForm.controls.Details.controls[ind].controls.SODUDFs.addControl(`${udf.aliasID}`, new FormControl());
      });

      let detailUdfs = (await this.soSvc.GetDetailUDFs(data.soDetailId)) as IUDFData[];
      detailUdfs.forEach((el) => {
        this.soForm.controls.Details.controls[ind].controls.SODUDFs.controls[el.aliasID].setValue(el.fieldVal);
      });
    } else {
      sod.controls.CurrencyCode.setValue(this.selectedCurrency);
      sod.controls.UoMCode.setValue(this.selectedUoM);

      console.log('1', this.filteredUoMs);
      console.log('2', this.selectedUoM);
      console.log('3', sod.controls.UoMCode.value);

      let uom = this.filteredUoMs.find((x) => { return x.uomCode == this.selectedUoM; });
      sod.controls.UoMEntry.setValue(uom?.uomEntry.toString()!);
      this.soForm.controls.Details.push(sod);
      this.sodUDFs.forEach((udf) => {
        this.soForm.controls.Details.controls[ind].controls.SODUDFs.addControl(`${udf.aliasID}`, new FormControl());
      });
    }
  }

  setCurrencyCode() {
    this.selectedCurrency = this.soForm.controls.HeaderCurrencyCode.value.toString();
  }

  toggleHeaderContentTabDisplay() {
    if (this.tabContenttDisplay === 'display:none;')
      this.tabContenttDisplay = 'display:block;';
    else this.tabContenttDisplay = 'display:none;';
  }

  removeItem(index: any) {
    if (confirm('Do you want to remove?')) {
      let poDetailId =
        this.soForm.controls.Details.at(index).controls.SODetailId.value!;
      this.soDetailIdsRemoved.push(poDetailId);
      this.soForm.controls.Details.removeAt(index);
      this.summarycalculation();
    }
  }

  isItemValid = false;
  getItemDetail(i: any) {
    let itemCode = this.soForm.controls.Details.at(i).controls.ItemCode.value;
    let item = this.items.find((x) => x.itemCode === itemCode) as IItem;
    if (GlobalFuncs.validateValue(item.itemDescription)) {
      this.soForm.controls.Details.at(i).controls.ItemDescription.setValue(
        item.itemDescription
      );
      this.isItemValid = true;
    } else this.isItemValid = false;
  }

  performCalculation(index: any) {
    let qty = this.soForm.controls.Details.at(index).controls.Quantity
      .value as number;
    let price = GlobalFuncs.setCurrencyFormat(
      this.soForm.controls.Details.at(index).controls.Price.value as number
    );
    if (qty > 0 && price > 0) {
      this.soForm.controls.Details.at(index).controls.TotalAmount.setValue(
        GlobalFuncs.setCurrencyFormat(qty * price)
      );
      let totalAmount = GlobalFuncs.setCurrencyFormat(
        this.soForm.controls.Details.at(index).controls.TotalAmount
          .value as number
      );
      if (totalAmount > 0) {
        let selectedTaxGroupName = this.soForm.controls.Details.at(index)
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
          this.soForm.controls.Details.at(index).controls.TaxRate.setValue(
            rate
          );
          this.soForm.controls.Details.at(index).controls.TaxAmount.setValue(
            taxAmount
          );
          this.soForm.controls.Details.at(
            index
          ).controls.TotalAmountAfterTax.setValue(totalAmount + taxAmount);
        }
      }
    }
    this.summarycalculation();
  }

  summarycalculation() {
    if (this.soForm.controls.Details.controls.length > 0) {
      let array = this.soForm.getRawValue().Details;
      let totalAmount = 0;
      let taxAmount = 0;
      array.forEach((x: any) => {
        totalAmount = (totalAmount + x.TotalAmount);
        taxAmount += x.TaxAmount;
      });
      this.soForm.controls.TotalSOAmount?.setValue(totalAmount.toLocaleString());
      this.soForm.controls.TotalSOTaxAmount?.setValue(taxAmount.toLocaleString());
      this.soForm.controls.TotalSOAmountWithTax?.setValue((totalAmount + taxAmount).toLocaleString());
    }
  }

  async SaveSaleOrder() {
    if (this.validateForm()) {
      let totalAmount = this.soForm.controls.TotalSOAmount.value.split(",").join("");
      let totalTaxAmount = this.soForm.controls.TotalSOTaxAmount.value.split(",").join("");
      let totalNetAmount = this.soForm.controls.TotalSOAmountWithTax.value.split(",").join("");

      this.soForm.controls.TotalSOAmount.setValue(totalAmount);
      this.soForm.controls.TotalSOTaxAmount.setValue(totalTaxAmount);
      this.soForm.controls.TotalSOAmountWithTax.setValue(totalNetAmount);

      if (this.isReadOrWritePermitted) {
        this.setBranchId();
        if (this.soForm.valid) {
          if (this.isEdit) {
            // Deleting deteled records before Update
            this.soDetailIdsRemoved.forEach(async (soDetailId) => {
              await this.soSvc.DeleteSaleOrderDetail(soDetailId);
            });
            // Update records after deleting
            let res = await this.soSvc.UpdateSaleOrder(
              this.soIdForEdit,
              this.soForm.getRawValue()
            );
            if (res.status === 200) {
              this.toastrAlert.success(
                'Sale Order was updated successfully.',
                this.alertHeaderText,
                { timeOut: 3000 }
              );
              this.soDetailIdsRemoved = [];
              this.navSvc.navigateToSaleOrdersList();
            } else
              this.toastrAlert.warning(
                'Failed to update Sale Order!',
                this.alertHeaderText,
                { timeOut: 3000 }
              );
          } else {
            let res = await this.soSvc.SaveSaleOrder(this.soForm.getRawValue(), LocalStorageService.getSapDbName());
            console.log(res);
            if (res.status === 200) {
              this.toastrAlert.success(
                'Sale Order was saved successfully.',
                this.alertHeaderText,
                { timeOut: 3000 }
              );
              this.navSvc.navigateToSaleOrdersList();
            } else
              this.toastrAlert.warning(
                'Failed to save Sale Order!',
                this.alertHeaderText,
                { timeOut: 3000 }
              );
          }
        } else {
          const controls = this.soForm.controls;
          for (const name in controls) {
            if (controls[name].invalid) {
              alert('invalid: ' + name);
              if (name === 'Details') {
                const detailfgs = this.soForm.controls['Details'].controls as FormGroup[];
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
          'You do not have enough permission to create or edit "Sale Order".',
          this.alertHeaderText,
          { timeOut: 3000 }
        );
      }
    }
  }

  validateForm(): boolean {
    const detailfgs = this.soForm.controls['Details'].controls as FormGroup[];
    detailfgs.forEach((fg) => {
      let fgcontrols = fg.controls;
      for (const fgctrl in fgcontrols) {
        console.log(fgctrl);
      }
      return false;
    });
    return true;
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.soForm.controls;
    for (const name in controls)
      if (controls[name].invalid)
        invalid.push(name);
    return invalid;
  }

  selectedUoM: string = '';
  isVendorValid = false;
  setVendorCode() {
    let vendor = this.businessPartners.find((x) => x.bpName === this.soForm.controls.VendorName.value.toString());
    this.selectedCurrency = vendor?.currency.toString()!;
    this.soForm.controls.HeaderCurrencyCode.setValue(vendor?.currency);
    if (this.soForm.controls.Details.length > 0) {
      this.soForm.controls.Details.controls.forEach((val: any) => {
        val.controls.UoMCode.setValue(this.selectedUoM);
        val.controls.UoMEntry.setValue(this.filteredUoMs.find(x => { return x.uomCode === this.selectedUoM; })?.uomEntry);
      })
    }

    if (vendor?.country !== 'PK')
      this.soForm.controls.Series.setValue(121);
    else this.soForm.controls.Series.setValue(120);

    if (!GlobalFuncs.validateValue(vendor?.bpCode)) this.isVendorValid = false;
    else {
      this.soForm.controls.VendorCode.setValue(vendor?.bpCode);
      this.isVendorValid = true;
    }

    // console.log('selected UoM changed to: ', this.selectedUoM);
    console.log('series value changed to: ', this.soForm.controls.Series.value);
    console.log('vendor code value changed to: ', this.soForm.controls.VendorCode.value);
  }

  isUdfVendorValid = true;
  setUdfVendorCode(comno: number) {
    if (comno == 1) {
      let vendorName = <string>this.soForm.controls.SOUDFs.controls['Com1Code'].value;
      let vendorCode = <string>(
        this.businessVendors.find((x) => x.bpName === vendorName)?.bpCode
      );

      if (!GlobalFuncs.validateValue(vendorCode)) this.isUdfVendorValid = false;
      else {
        this.soForm.controls.SOUDFs.controls['Com1Code'].setValue(vendorCode);
        this.soForm.controls.SOUDFs.controls['Com1Name'].setValue(vendorName);
        this.isUdfVendorValid = true;
      }
    }
    else {
      let vendorName = <string>this.soForm.controls.SOUDFs.controls['Com2Code'].value;
      let vendorCode = <string>(
        this.businessVendors.find((x) => x.bpName === vendorName)?.bpCode
      );

      if (!GlobalFuncs.validateValue(vendorCode)) this.isUdfVendorValid = false;
      else {
        this.soForm.controls.SOUDFs.controls['Com2Code'].setValue(vendorCode);
        this.soForm.controls.SOUDFs.controls['Com2Name'].setValue(vendorName);
        this.isUdfVendorValid = true;
      }
    }
  }

  setBranchId() {
    let branchName: string = '';

    if (this.selectedBranchId === 19)
      branchName = 'Spinning';
    else if (this.selectedBranchId === 1)
      branchName = 'Life Style';

    this.soForm.controls.BranchId.setValue(this.selectedBranchId);
    this.soForm.controls.BranchName.setValue(branchName);
  }

  isPaymentTermValid = false;
  setPaymentTermId() {
    let paymentTermName = <string>this.soForm.controls.PaymentTermName.value;
    let paymentTermId = <number>(
      this.paymentTerms.find((x) => x.paymentTermName === paymentTermName)
        ?.paymentTermId
    );
    if (!GlobalFuncs.validateValue(paymentTermId))
      this.isPaymentTermValid = false;
    else {
      this.soForm.controls.PaymentTermId.setValue(paymentTermId);
      this.isPaymentTermValid = true;
    }
  }

  isTaxGroupValid = false;
  setTaxGroupCode(index: any) {
    let taxGroupName =
      this.soForm.controls.Details.controls.at(index)?.controls.TaxGroupName
        ?.value;
    let taxGroupCode = <string>(
      this.vatGroups.find((x) => x.taxGroupName === taxGroupName)?.taxGroupCode
    );
    if (!GlobalFuncs.validateValue(taxGroupName)) this.isTaxGroupValid = false;
    else {
      this.soForm.controls.Details.controls
        .at(index)
        ?.controls.TaxGroupCode?.setValue(taxGroupCode);
      this.isTaxGroupValid = true;
    }
  }

  isWarehouseValid = false;
  setWarehouseCode(index: any) {
    let warehouseName =
      this.soForm.controls.Details.controls.at(index)?.controls.WarehouseName
        ?.value;
    let warehouseCode = <string>(
      this.warehouses.find((x) => x.whsName === warehouseName)
        ?.whsCode
    );
    if (!GlobalFuncs.validateValue(warehouseCode))
      this.isWarehouseValid = false;
    else {
      this.soForm.controls.Details.controls
        .at(index)
        ?.controls.WarehouseCode?.setValue(warehouseCode);
      this.isWarehouseValid = true;
    }
  }

  setWarehouseCodeItemWise(index: any, whsCode: string) {
    if (!GlobalFuncs.validateValue(whsCode))
      this.isWarehouseValid = false;
    else {
      this.soForm.controls.Details.controls.at(index)?.controls.WarehouseName?.setValue((this.warehouses.find((x) => { return x.whsCode === whsCode }) as IWarehouse).whsName);
      this.isWarehouseValid = true;
    }
  }

  setPackName(event: any, i: number) {
    let packCode: string = event.target.value;
    let packName = this.filteredPackingCodes.find(x => { return x.packCode == packCode })?.packName;
    this.soForm.controls.Details.controls[i].controls.SODUDFs.controls['PackName'].setValue(packName);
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

  sendBusinessVendorData(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    let searchValues: string[] = text.split(' ');
    if (searchValues.length > 1) {
      searchValues.forEach(val => {
        let filteredBusinessVendors = this.businessVendors.filter((x) => x.bpName.toLowerCase().includes(val) || x.bpCode.toLowerCase().includes(val)) as IBusinessPartner[];
        filteredBusinessVendors.forEach(el => {
          if (this.filteredBusinessVendors.find((y) => y.bpName === el.bpName) === undefined) {
            let obj: IBusinessPartner = {
              bpCode: el.bpCode,
              bpName: el.bpName,
              bpType: el.bpType,
              currency: el.currency,
              country: el.country
            };
            this.filteredBusinessVendors.push(obj);
          }
        });
      });
    }
    else this.filteredBusinessVendors = this.businessVendors.filter((x) => x.bpCode.toLowerCase().includes(text) || x.bpName.toLowerCase().includes(text));
    this.filteredBusinessVendors.sort((a, b) => (a.bpName < b.bpName ? -1 : 1)) as IBusinessPartner[];
  }

  async initItems() {
    this.items = (await this.itemLogic.getSellItemsByBranch(parseInt(LocalStorageService.getBranchId()!)));
    this.itemsPlaceHolder = this.itemLogic.getItemPlaceHolder(this.items);
  }

  async initUoMs() {
    this.filteredUoMs = await this.uomLogic.getAllActiveUoMs();
  }

  filterItems(event: any) {
    let text: string = event.target.value.trim().toLowerCase();
    if (text != "" && text.length > 2) {
      let searchValues: string[] = text.split(' ');
      if (searchValues.length > 1) {
        searchValues.forEach(val => {
          let filteredItms = this.items.filter((x) => x.itemDescription.toLowerCase().includes(val) || x.itemCode.toLowerCase().includes(val)) as IItem[];
          filteredItms.forEach(el => {
            if (this.filteredItems.find((y) => y.itemCode === el.itemCode) === undefined) {
              let itm: IItem = {
                itemCode: el.itemCode,
                itemDescription: el.itemDescription,
                dfltWH: el.dfltWH,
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