export interface IErpPermType {
  permTypeId: number;
  permTypeName: string;
}

export interface IObjDetail {
  objectId: number;
  objName: string;
  sapObjCode: string;
  sapPermId: number;
  sapTitleTable: string;
  sapRowTable: string;
  isErpObj: boolean;
}

export interface IObjPerm {
  objPermId: number;
  objectId: number;
  permTypeId: number;
}

export interface IRoleErpPerm {
  permissionId: number;
  roleId: number;
  objPermId: number;
}

export interface IRole {
  roleId: number;
  roleName: string;
  sapUserId: number;
  sapUsername: string;
  sapUserCode: string;
  sapUserTplId: number;
  sapUserDbName: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface IRoleSapPerm {
  objectCode: number;
  permissionId: number;
  permissionType: number;
  roleId: number;
}

export interface IUserRole {
  userId: number;
  roleId: number;
}

export interface IUser {
  userId: number;
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  isActive: boolean;
  roles: IRole[] | null;
}

export interface ISeries {
  // objectCode: string;
  series: number;
  seriesName: string;
  // initialNum: number;
  // nextNumber: number;
  // lastNum: number;
}

export interface IShippingType {
  trnspCode: number;
  trnspName :string;
}

export interface ISlpCode {
  slpCode: number;
  slpName :string;
}

export interface ISapUserPermission {
  objectCode: number;
  permissionId: number;
  permissionType: number;
  sapUserId: number;
  erpUserId: number;
}

export interface IBranch {
  branchId: number;
  branchName: string;
}

export interface ICompany {
  dbName: string;
  cmpName: string;
}

export interface IReportDoc {
  docUID: string | null;
  keyValPairs: { key: string; value: string }[];
}

export interface IKeyValPair {
  key: string;
  val: string;
}

export interface IDocument {
  id: number;
  docName: string;
  docUID: string;
}

export interface IDocParam {
  id: number;
  docUID: string;
  paramName: string;
  paramType: string;
  paramIndex: number;
  isDiscrete: boolean;
  opts: IDocParamVal[];
}

export interface IDocParamVal {
  id: number;
  discreteValue: string;
  discreteValueIndex: number;
  docParamId: number;
}

export interface IBusinessPartner {
  bpCode: string;
  bpName: string;
  bpType: string;
  currency: string;
  country: string;
}

export interface ICurrencyCode {
  currencyCode: string;
  currencyName: string;
}

export interface IItem {
  itemCode: string;
  itemDescription: string;
  dfltWH: string;
  ugpEntry: number;
}

export interface IUoM {
  uomEntry: number;
  uomCode: string;
  uomName: string;
}

export interface IPackingCode {  
  packCode: string;
  packName: string;
}

export interface IPaymentTerm {
  paymentTermId: number;
  paymentTermName: string;
}

export interface IPurchaseOrderDetail {
  poDetailId: number;
  poId: number;
  itemCode: string;
  itemDescription: string;
  quantity: number;
  price: number;
  totalAmount: number;
  taxGroupCode: string;
  taxGroupName: string;
  taxRate: number;
  taxAmount: number;
  totalAmountAfterTax: number;
  warehouseCode: string;
  warehouseName: string;
  currencyCode: string;
}

export interface IPurchaseRequisitionDetail {
  prDetailId: number;
  prId: number;
  itemCode: string;
  itemDescription: string;
  quantity: number;
  price: number;
  totalAmount: number;
  taxGroupCode: string;
  taxGroupName: string;
  taxRate: number;
  taxAmount: number;
  totalAmountAfterTax: number;
  warehouseCode: string;
  warehouseName: string;
  currencyCode: string;
}

export interface ISaleOrderDetail {
  soDetailId: number;
  soId: number;  
  itemCode: string;
  itemDescription: string;
  uoMEntry:string;
  uoMCode:string;
  quantity: number;
  price: number;
  totalAmount: number;
  taxGroupCode: string;
  taxGroupName: string;
  taxRate: number;
  taxAmount: number;
  totalAmountAfterTax: number;
  warehouseCode: string;
  warehouseName: string;
  currencyCode: string;
}

export interface IPurchaseOrder {
  poId: number;
  poNum: number;
  series: number;
  vendorCode: string; //CardCode
  vendorName: string;
  poDate: string;
  poDeliveryDate: string;
  poType: string;
  branchId: number;
  branchName: string;
  paymentTermId: number;
  paymentTermName: string;
  comments: string;
  totalPOAmount: number;
  totalPOTaxAmount: number;
  totalPOAmountWithTax: number;
  createdBy: number;
  createdAt: string;
  modifiedBy: number;
  modifiedAt: string;
  isActive: boolean;
}

export interface IPurchaseRequisition {
  prId: number;
  prNum: number;
  series: number;
  vendorCode: string; //CardCode
  vendorName: string;
  prDate: string;
  prDeliveryDate: string;
  prType: string;
  branchId: number;
  branchName: string;
  paymentTermId: number;
  paymentTermName: string;
  comments: string;
  totalPRAmount: number;
  totalPRTaxAmount: number;
  totalPRAmountWithTax: number;
  createdBy: number;
  createdAt: string;
  modifiedBy: number;
  modifiedAt: string;
  isActive: boolean;
}

export interface ISaleOrder {
  soId: number;
  soNum: number;
  series: number;
  vendorCode: string;
  vendorName: string;
  soDate: string;
  soDeliveryDate: string;
  soType: string;
  branchId: number;
  branchName: string;
  paymentTermId: number;
  paymentTermName: string;
  shippingType: string;
  numAtCard: string;
  slpCode: number;
  comments: string;
  totalSOAmount: number;
  totalSOTaxAmount: number;
  totalSOAmountWithTax: number;
  createdBy: number;
  createdAt: string;
  modifiedBy: number;
  modifiedAt: string;
  isActive: boolean;
}

export interface ISapPurchaseOrderDetail {
  itemCode: string;
  quantity: number;
  price: number;
  lineTotal: number; //TotalAmount / LineTotal
  vatGroup: string;
  whsCode: string;
}

export interface ISapPurchaseRequisitionDetail {
  itemCode: string;
  quantity: number;
  price: number;
  lineTotal: number; //TotalAmount / LineTotal
  vatGroup: string;
  whsCode: string;
}

export interface ISapPurchaseOrder {
  CardCode: string; //CardCode/VendorCode
  DocNum: number;
  DocDate: string;
  DocDueDate: string;
  Comments: string;
  Bpl_IDAssignedToInvoice: number;
}

export interface ISapPurchaseRequisition {
  CardCode: string; //CardCode/VendorCode
  DocNum: number;
  DocDate: string;
  DocDueDate: string;
  Comments: string;
  Bpl_IDAssignedToInvoice: number;
}

export interface ISapSaleOrderDetail {
  itemCode: string;
  quantity: number;
  price: number;
  lineTotal: number; //TotalAmount / LineTotal
  vatGroup: string;
  whsCode: string;
}

export interface ISapSaleOrder {
  CardCode: string; //CardCode/VendorCode
  DocNum: number;
  DocDate: string;
  DocDueDate: string;
  Comments: string;
  BPL_IDAssignedToInvoice: number;
}

export interface ISapUserAuth {
  UserName: string;
  Password: string;
  CompanyDB: string;
}

export interface IVendorGroup {
  groupCode: number;
  groupName: string;
}

export interface IUDFData {
  tableID: string;
  fieldID: number;
  pkid: number;
  lineNum: number | null;
  fieldVal: string;
  aliasID: string;
}

export interface IUDF {
  udfId: 0;
  tableID: string;
  fieldID: number;
  aliasID: string;
  descr: string;
  typeID: string;
  editType: string;
  sizeID: number;
  editSize: number;
  dflt: string;
  notNull: string;
  indexID: string;
  rTable: string;
  controlType: string;
  opts: IDropdownMember[];
}

export interface IUDFWithMapping {
  udfId: 0;
  tableID: '';
  fieldID: 0;
  aliasID: '';
  descr: '';
  typeID: '';
  editType: '';
  sizeID: 0;
  editSize: 0;
  dflt: '';
  notNull: '';
  indexID: '';
  rTable: '';
  udfMappingId: 0;
  series: 0;
  groupCode: 0;
  itmsGrpCode: 0;
}

export interface IVATGroup {
  taxGroupCode: string;
  taxGroupName: string;
  taxGroupRate: number;
}

export interface IWarehouse {
  whsCode: string;
  whsName: string;
}

export interface IDropdownMember {
  fLdValue: string;
  descr: string;
}

export interface IUserAuth {
  username: string;
  password: string;
}

export interface ISapRole {
  RoleId: number;
  RoleName: string;
  SapUserId: number;
  SapUsername: string;
  SapUserCode: string;
  SapUserTplId: number;
  SapUserDbName: string;
  IsDefault: boolean;
  IsActive: boolean;
}

export interface IRolePartial {
  roleName: string;
  sapUserCode: string;
  sapUserDbName: string;
}


