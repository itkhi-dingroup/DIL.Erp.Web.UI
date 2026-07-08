import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  constructor() { }

  static clear(){
    this.removeToken();
    this.removeBranchId();
    this.removeCompanyName();
    this.removeErpDbName();
    this.removeUserId();    
    this.removeUserFullName();
    this.removeUserUsername();
    this.removeSapDbName();
    this.removeSapUsername();
    this.removeSapTplId();
    this.removeSapUserCode();
    this.removeSapUserId();
    this.removeUserRoleId();
  }

  static setToken(token: string) {    
    sessionStorage.setItem("dil_erp_token", token);
  }
  static removeToken() {
    sessionStorage.removeItem('dil_erp_token');
  }
  static getToken(): string | null{
    return sessionStorage.getItem('dil_erp_token');
  }

  //USER INFORMATION
  //USERNAME START
  static storeUserUsername(username: string) {
    localStorage.setItem("dil_erp_username", username);
  }
  static removeUserUsername() {
    localStorage.removeItem("dil_erp_username");
  }
  static getUserUsername(): string {
    return localStorage.getItem('dil_erp_username')!;
  }

  static storeUserRoleId(roleId: string) {
    localStorage.setItem("dil_erp_roleid", roleId);
  }
  static removeUserRoleId() {
    localStorage.removeItem("dil_erp_roleid");
  }
  static getUserRoleId(): string {
    return localStorage.getItem('dil_erp_roleid')!;
  }

  //FULLNAME START
  static storeUserFullName(fullName: string) {
    localStorage.setItem("dil_erp_fullname", fullName);
  }
  static removeUserFullName() {
    localStorage.removeItem("dil_erp_fullname");
  }
  static getUserFullName(): string {
    return localStorage.getItem('dil_erp_fullname')!;
  }

  //SAP USERID
  static storeSapUserId(userId: string) {
    localStorage.setItem("dil_erp_sapuserid", userId);
  }
  static getSapUserId() {
    return localStorage.getItem("dil_erp_sapuserid");
  }
  static removeSapUserId() {
    localStorage.removeItem("dil_erp_sapuserid");
  }

  //SAP USERCODE
  static storeSapUsername(username: string) {
    localStorage.setItem("dil_erp_sapusername", username);
  }
  static getSapUsername() {
    return localStorage.getItem("dil_erp_sapusername");
  }
  static removeSapUsername() {
    localStorage.removeItem("dil_erp_sapusername");
  }

  //SAP USERCODE
  static storeSapUserCode(userCode: string) {
    localStorage.setItem("dil_erp_sapusercode", userCode);
  }
  static getSapUserCode() {
    return localStorage.getItem("dil_erp_sapusercode");
  }
  static removeSapUserCode() {
    localStorage.removeItem("dil_erp_sapusercode");
  }

  //SAP TPLId
  static storeSapTplId(tplId: string) {
    localStorage.setItem("dil_erp_saptplid", tplId);
  }
  static removeSapTplId() {
    localStorage.removeItem("dil_erp_saptplid");
  }
  static getSapTplId(): string {
    return localStorage.getItem('dil_erp_saptplid')!;
  }

  //SAP DBNAME
  static storeSapDbName(dbName: string) {
    if (dbName === '10 SPN_LIVE')
      this.storeBranchId('19');
    else if (dbName === '01 BTW_LIVE')
      this.storeBranchId('1');
    localStorage.setItem("dil_erp_sapdbname", dbName);
  }
  static removeSapDbName() {
    localStorage.removeItem("dil_erp_sapdbname");
  }
  static getSapDbName(): string {
    return localStorage.getItem('dil_erp_sapdbname')!;
  }

  //COMPANY INFORMATION
  //COMPANY NAME START
  static storeCompanyName(companyName: string) {
    localStorage.setItem("dil_erp_companyname", companyName);
  }
  static removeCompanyName() {
    localStorage.removeItem("dil_erp_companyname");
  }
  static getCompanyName(): string {
    return localStorage.getItem('dil_erp_companyname')!;
  }

  //BRANCH ID START
  static storeBranchId(branchId: string) {
    localStorage.setItem("dil_erp_branchId", branchId);
  }
  static removeBranchId() {
    localStorage.removeItem("dil_erp_branchId");
  }
  static getBranchId(): string | null {
    return localStorage.getItem('dil_erp_branchId');
  }

  //ERP DATABASE NAME START
  static storeErpDbName(dbName: string) {
    localStorage.setItem("dil_erp_erpdbname", dbName);
  }
  static removeErpDbName() {
    localStorage.removeItem("dil_erp_erpdbname");
  }
  static getErpDbName(): string {
    return localStorage.getItem('dil_erp_erpdbname')!;
  }

  //ERP USER ID START
  static storeUserId(erpUserId: string) {
    localStorage.setItem("dil_erp_erpuserid", erpUserId);
  }
  static removeUserId() {
    localStorage.removeItem("dil_erp_erpuserid");
  }
  static getUserId(): string {
    return localStorage.getItem('dil_erp_erpuserid')!;
  }
}