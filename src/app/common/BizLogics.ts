import { ToastrService } from "ngx-toastr";
import { AppInjector } from "src/app/app.module";
import { IBranch, IBusinessPartner, ICompany, ICurrencyCode, IDropdownMember, IItem, IPackingCode, IPaymentTerm, IRole, IRolePartial, ISeries, IShippingType, ISlpCode, IUDF, IUDFWithMapping, IUoM, IUser, IUserAuth, IUserRole, IVATGroup, IVendorGroup, IWarehouse } from "src/app/shared/erp-models";
import { RoleService } from "src/app/shared/role.service";
import { CompanyService } from "../shared/company.service";
import { HttpClient, HttpStatusCode } from "@angular/common/http";
import { UserRoleService } from "../shared/user-role.service";
import { UserService } from "../shared/user.service";
import { LocalStorageService } from "../shared/local-storage.service";
import { MasterService } from "../shared/master.service";
import { GlobalFuncs } from "./GlobalFuncs";
import { UdfService } from "../shared/udf.service";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

export class RoleLogic extends RoleService {
    toastrAlert;

    constructor() {
        super(AppInjector.get(HttpClient));
        this.toastrAlert = AppInjector.get(ToastrService);
    }

    async getRole(roleId: number) {
        return await this.get(roleId) as IRole;
    }

    async getAllRoles() {
        let roles = await this.getAll() as IRole[];
        if (roles.length > 0)
            return this.getSorted(roles);
        else this.toastrAlert.error("Error occurred while fetch roles from server.", "Erp Web-UI", { timeOut: 3000 });
        return null;
    }

    async getRolesByCompany(dbName: string) {
        let res = await this.getByCompany(dbName);
        if (res.status === HttpStatusCode.Ok) {
            let roles = res.body as IRole[];
            if (roles.length > 0)
                return this.getSorted(roles);
            else this.toastrAlert.warning("No Roles were found for selected company.", "Erp Web-UI", { timeOut: 3000 });
        }
        else this.toastrAlert.error("Error occurred while fetch roles from server.", "Erp Web-UI", { timeOut: 3000 });
        return null;
    }

    async saveRole(role: IRolePartial) {
        let res: any;
        this.save(role).subscribe({
            next: (resp) => {
                res = resp;
                this.toastrAlert.success('Role was saved successfully.', 'Role', { timeOut: 3000 });
            },
            error: (res) => this.toastrAlert.error(res.error, "Erp Web-UI", { timeOut: 3000 })
        });
    }

    async getRolesCount() {
        return await this.getCount() as number;
    }

    getSorted(objectList: IRole[]) {
        return objectList.sort((a, b) => (a.sapUserDbName < b.sapUserDbName ? -1 : 1));
    }
}

export class CompanyLogic extends CompanyService {
    toastrAlert;

    constructor() {
        super(AppInjector.get(HttpClient));
        this.toastrAlert = AppInjector.get(ToastrService);
    }

    async loadAllCompanies() {
        let result = await this.getCompanies() as ICompany[];
        let fresult: ICompany[] = [];

        result.forEach((el) => {
            fresult.push(el);
        });

        if (fresult.length > 0)
            return this.getSorted(fresult);
        else {
            this.toastrAlert.error("Error occurred while fetch companies from server.", "Erp Web-UI", { timeOut: 3000 });
            return null;
        }
    }

    getSorted(objectList: ICompany[]) {
        return objectList.sort((a, b) => (a.dbName < b.dbName ? -1 : 1));
    }
}

export class UserRoleLogic extends UserRoleService {
    toastrAlert;

    constructor() {
        super(AppInjector.get(HttpClient));
        this.toastrAlert = AppInjector.get(ToastrService);
    }

    async getUserRoleByUser(userId: number) {
        return await this.getByUser(userId) as IUserRole[];
    }

    async getFirstUserRole(userId: number) {
        return await this.getFirst(userId);
    }

    async GetUserRoleCount() {
        return await this.getCount();
    }

    async saveUserRole(userRole: IUserRole) {
        if ((await this.save(userRole)).status === HttpStatusCode.Ok)
            this.toastrAlert.success('User Role was saved successfully.', 'Role', { timeOut: 3000 })
        else this.toastrAlert.error("Error occurred while saving 'User Role'.", "Erp Web-UI", { timeOut: 3000 });
    }
}

export class UserLogic extends UserService {
    toastrAlert;

    constructor() {
        super(AppInjector.get(HttpClient));
        this.toastrAlert = AppInjector.get(ToastrService);
    }

    UserLoginForm() {
        return new FormGroup({
            username: new FormControl('', Validators.required),
            password: new FormControl('', Validators.required),
            companyId: new FormControl(null, [
                Validators.required,
                Validators.min(1),
            ]),
        });
    }

    UserRegistrationForm() {
        return new FormGroup({
            userId: new FormControl(''),
            firstName: new FormControl('', [
                Validators.required,
                Validators.minLength(3),
                Validators.maxLength(50),
                Validators.pattern('[a-zA-Z].*'),
            ]),
            lastName: new FormControl('', [
                Validators.required,
                Validators.minLength(3),
                Validators.maxLength(50),
                Validators.pattern('[a-zA-Z].*'),
            ]),
            username: new FormControl('', [
                Validators.required,
                Validators.minLength(2),
                Validators.maxLength(50),
            ]),
            password: new FormControl('', [
                Validators.required,
                Validators.minLength(4),
                Validators.maxLength(50)
            ]),
            confirmPassword: new FormControl('', [Validators.required]),
            // userCode: new FormControl('', [Validators.required]),
            // company: new FormControl('', [Validators.required]),
            role: new FormControl('', [Validators.required]),
            isActive: new FormControl('')
        });
    }

    getUserCount() {
        return this.getCount();
    }

    async getAllUsers() {
        return await this.getAll() as IUser[];
    }

    async saveUser(user: IUser) {
        let status = (await this.save(user)).status;
        if (status == HttpStatusCode.Ok)
            this.toastrAlert.success('New User was created successfully.', 'User', { timeOut: 3000 })
        else if (status == HttpStatusCode.Unauthorized)
            this.toastrAlert.error("Your are not authorized to create new User.", "Erp Web-UI", { timeOut: 3000 });
        else this.toastrAlert.error("Error occurred while saving 'User'.", "Erp Web-UI", { timeOut: 3000 });
    }

    isUserLoggedIn() {
        return LocalStorageService.getToken() ? true : false;
    }

    logUserIn(userAuth: IUserAuth) {
        return this.login(userAuth);
    }

    storeToLocalStorage(user: IUser, role: IRole) {
        LocalStorageService.storeUserId(user.userId.toString());
        LocalStorageService.storeUserUsername(user.username);
        LocalStorageService.storeUserFullName(user.firstName + ' ' + user.lastName);
        LocalStorageService.storeUserRoleId(role.roleId.toString());
        LocalStorageService.storeSapUserId(role.sapUserId.toString());
        LocalStorageService.storeSapUsername(role.sapUsername);
        LocalStorageService.storeSapUserCode(role.sapUserCode);
        LocalStorageService.storeSapTplId(role.sapUserTplId.toString());
        LocalStorageService.storeSapDbName(role.sapUserDbName);
    }

    async getUserByUsername(username: string, token: string) {
        return await this.getByUsername(username, token) as IUser;
    }
}

export class BusinessPartnerLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllBusinessPartners(series: string, cardType: string) {
        let businessPartners = await this.getBusinessPartners(series, cardType) as IBusinessPartner[];
        console.log('Business Partners: ' + businessPartners.length);
        return businessPartners;
    }

    async getAllBusinessVendors(series: string, cardType: string) {
        let businessPartners = await this.getBusinessPartners(series, cardType) as IBusinessPartner[];
        console.log('Business Vendors: ' + businessPartners.length);
        return businessPartners;
    }

    getBusinessPartnerPlaceHolder(businessPartners: any) {
        return businessPartners[GlobalFuncs.getRandomNumber(businessPartners.length)].businessPartnerName;
    }

    getBusinessVendorPlaceHolder(businessPartners: any) {
        return businessPartners[GlobalFuncs.getRandomNumber(businessPartners.length)].businessPartnerName;
    }
}

export class BranchLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllBranches() {
        let branches = await this.getBranches() as IBranch[];
        console.log('Branches:' + branches.length);
        return branches;
    }
    getBranchPlaceHolder(branches: any) {
        return branches[this.getRandomBranchIndex(branches)].branchName;
    }
    getSelectedBranchId(branches: any) {
        return branches[this.getRandomBranchIndex(branches)].branchId
    }
    private getRandomBranchIndex(branches: any) {
        return GlobalFuncs.getRandomNumber(branches.length);
    }
}

export class SeriesLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllSeries(objectCode: string, branchId: string, groupCode: number) {
        return await this.getSeries(objectCode, branchId, groupCode) as ISeries[];
    }
}

export class ShippingTypeLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllShippingTypes() {
        let shippingTypes = await this.getShippingTypes() as IShippingType[];
        console.log('Shipping Types: ' + shippingTypes.length);
        return shippingTypes;
    }
}

export class SlpCodeLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllSlpCodes() {
        let slpCodes = await this.getSlpCodes() as ISlpCode[];
        console.log('Slp Codes: ' + slpCodes.length);
        return slpCodes;
    }
}

export class CurrencyCodeLogic extends MasterService {

    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllCurrencyCodes() {
        let currencyCodes = await this.getCurrencyCodes() as ICurrencyCode[];
        console.log('Currency Codes: ' + currencyCodes.length);
        return currencyCodes;
    }
}

export class ItemLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getItemsBySeries(series: number) {
        if (series > 0) {
            let items = await this.getActiveItemsBySeries(series) as IItem[];
            console.log('Items: ' + items.length);
            return items;
        }
        else {
            let items = await this.getActiveItems() as IItem[];
            console.log('Items: ' + items.length);
            return items;
        }
    }

    async getItemsByBranch(branchId: number) {
        let items = await this.getActiveItemsByBranch(branchId) as IItem[];
        console.log('Items: ' + items.length);
        return items;
    }

    async getSellItemsByBranch(branchId: number) {
        let items = await this.getActiveSellItemsByBranch(branchId) as IItem[];
        console.log('Items: ' + items.length);
        return items;
    }

    getItemPlaceHolder(items: any) {
        return items[GlobalFuncs.getRandomNumber(items.length)].itemCode;
    }

    sendItemData(event: any, items: IItem[], filteredItems: IItem[]) {
        let text = event.target.value.trim().toLowerCase();
        if (event.target.value.length > 2)
            filteredItems = items.filter(x => x.itemDescription.toLowerCase().includes(text) || x.itemCode.toLowerCase().includes(text)) as IItem[];
    }
}

export class PaymentTermLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllPaymentTerms() {
        let paymentTerms = await this.getPaymentTerms() as IPaymentTerm[];
        console.log('Payment Terms: ' + paymentTerms.length);
        return paymentTerms;
    }

    getPaymentTermPlaceHolder(paymentTerms: IPaymentTerm[]) {
        return paymentTerms[GlobalFuncs.getRandomNumber(paymentTerms.length)].paymentTermName;
    }
}

export class PurchaseOrderLogic extends UdfService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    PurchaseOrderForm() {
        return new FormGroup({
            POId: new FormControl({ value: 0, disabled: true }),
            PONum: new FormControl({ value: 0, disabled: true }, [Validators.required]),
            Series: new FormControl(126, [Validators.required]),
            VendorCode: new FormControl('', Validators.required),
            VendorName: new FormControl('', Validators.required),
            PODate: new FormControl(GlobalFuncs.formatDate(new Date()), Validators.required),
            PODeliveryDate: new FormControl(GlobalFuncs.formatDate(new Date()), Validators.required),
            POType: new FormControl('I', Validators.required),
            BranchId: new FormControl(0, Validators.required),
            BranchName: new FormControl('', Validators.required),
            PaymentTermId: new FormControl(0, Validators.required),
            PaymentTermName: new FormControl('', Validators.required),
            HeaderCurrencyCode: new FormControl('PKR', Validators.required),
            Comments: new FormControl(''),
            TotalPOAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalPOTaxAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalPOAmountWithTax: new FormControl({ value: 0, disabled: true }, Validators.required),
            Details: new FormArray([], Validators.required),
            POUDFs: new FormGroup({}),
        });
    }

    PurchaseOrderDetailForm() {
        return new FormGroup({
            PODetailId: new FormControl({ value: 0, disabled: true }),
            POId: new FormControl({ value: 0, disabled: true }),
            ItemCode: new FormControl('', Validators.required),
            ItemDescription: new FormControl({ value: '', disabled: true }, Validators.required),
            Quantity: new FormControl(0, [Validators.min(0), Validators.max(999999), Validators.required]),
            Price: new FormControl(0, [Validators.min(0), Validators.max(999999999), Validators.required]),
            TotalAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TaxGroupCode: new FormControl(''),
            TaxGroupName: new FormControl(''),
            TaxRate: new FormControl({ value: 0, disabled: true }, Validators.required),
            TaxAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalAmountAfterTax: new FormControl({ value: 0, disabled: true }, Validators.required),
            WarehouseCode: new FormControl('', Validators.required),
            WarehouseName: new FormControl('', Validators.required),
            CurrencyCode: new FormControl('PKR', Validators.required),
            PODUDFs: new FormGroup({}),
        });
    }

    // async getPOUDFs(tableName: string, formId: string, itemId: string, isTitleTable: boolean) {
    //     let udfs = await this.GetUDFs(tableName, formId, itemId, isTitleTable) as IUDF[];
    //     (udfs as IUDF[]).forEach(async (el) => {
    //         if (el.controlType === 'DD')
    //             el.opts = (await this.GetUDFsDropdownMembers('OPOR', el.fieldID.toString()) as IDropdownMember[]);
    //         else if (el.controlType === 'DDRT')
    //             el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
    //     });
    //     return udfs;
    // }

    // async getPODUDFs(tableName: string, formId: string, itemId: string, isTitleTable: boolean) {
    //     let udfs = await this.GetUDFs(tableName, formId, itemId, isTitleTable) as IUDF[];
    //     (udfs as IUDF[]).forEach(async (el) => {
    //         if (el.controlType === 'DD')
    //             el.opts = (await this.GetUDFsDropdownMembers('POR1', el.fieldID.toString()) as IDropdownMember[]);
    //         else if (el.controlType === 'DDRT')
    //             el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
    //     });
    //     return udfs;
    // }


    async getPOUDFs(tableName: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableName, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers('OPOR', el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }

    async getPODUDFs(tableName: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableName, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers('POR1', el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }
}

export class PurchaseRequisitionLogic extends UdfService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    PurchaseRequisitionForm() {
        return new FormGroup({
            PRId: new FormControl({ value: 0, disabled: true }),
            PRNum: new FormControl({ value: 0, disabled: true }, [Validators.required]),
            Series: new FormControl(126, [Validators.required]),
            VendorCode: new FormControl('', Validators.required),
            VendorName: new FormControl('', Validators.required),
            PRDate: new FormControl(GlobalFuncs.formatDate(new Date()), Validators.required),
            PRDeliveryDate: new FormControl(GlobalFuncs.formatDate(new Date()), Validators.required),
            PRType: new FormControl('I', Validators.required),
            BranchId: new FormControl(0, Validators.required),
            BranchName: new FormControl('', Validators.required),
            PaymentTermId: new FormControl(0, Validators.required),
            PaymentTermName: new FormControl('', Validators.required),
            HeaderCurrencyCode: new FormControl('PKR', Validators.required),
            Comments: new FormControl(''),
            TotalPRAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalPRTaxAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalPRAmountWithTax: new FormControl({ value: 0, disabled: true }, Validators.required),
            Details: new FormArray([], Validators.required),
            PRUDFs: new FormGroup({}),
        });
    }

    PurchaseRequisitionDetailForm() {
        return new FormGroup({
            PRDetailId: new FormControl({ value: 0, disabled: true }),
            PRId: new FormControl({ value: 0, disabled: true }),
            ItemCode: new FormControl('', Validators.required),
            ItemDescription: new FormControl({ value: '', disabled: true }, Validators.required),
            Quantity: new FormControl(0, [Validators.min(0), Validators.max(999999), Validators.required]),
            Price: new FormControl(0, [Validators.min(0), Validators.max(999999999), Validators.required]),
            TotalAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TaxGroupCode: new FormControl(''),
            TaxGroupName: new FormControl(''),
            TaxRate: new FormControl({ value: 0, disabled: true }, Validators.required),
            TaxAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalAmountAfterTax: new FormControl({ value: 0, disabled: true }, Validators.required),
            WarehouseCode: new FormControl('', Validators.required),
            WarehouseName: new FormControl('', Validators.required),
            CurrencyCode: new FormControl('PKR', Validators.required),
            PRDUDFs: new FormGroup({}),
        });
    }

    async getPRUDFs(tableName: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableName, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers('OPRQ', el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }

    async getPRDUDFs(tableName: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableName, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers('PRQ1', el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }
}

export class SaleOrderLogic extends UdfService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    SaleOrderForm() {
        return new FormGroup({
            SOId: new FormControl({ value: 0, disabled: true }),
            SONum: new FormControl({ value: 0, disabled: true }, [Validators.required]),
            Series: new FormControl(120, [Validators.required]),
            VendorCode: new FormControl('', Validators.required),
            VendorName: new FormControl('', Validators.required),
            SODate: new FormControl(GlobalFuncs.formatDate(new Date()), Validators.required),
            SODeliveryDate: new FormControl(GlobalFuncs.formatDate(new Date()), Validators.required),
            SOType: new FormControl('I', Validators.required),
            BranchId: new FormControl(0, Validators.required),
            BranchName: new FormControl('', Validators.required),
            PaymentTermId: new FormControl(0, Validators.required),
            PaymentTermName: new FormControl('', Validators.required),
            HeaderCurrencyCode: new FormControl('PKR', Validators.required),
            ShippingType: new FormControl('', Validators.required),
            NumAtCard: new FormControl(''),
            SlpCode: new FormControl('', Validators.required),
            Comments: new FormControl(''),
            TotalSOAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalSOTaxAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalSOAmountWithTax: new FormControl({ value: 0, disabled: true }, Validators.required),
            Details: new FormArray([], Validators.required),
            SOUDFs: new FormGroup({}),
        });
    }

    SaleOrderDetailForm() {
        return new FormGroup({
            SODetailId: new FormControl({ value: 0, disabled: true }),
            SOId: new FormControl({ value: 0, disabled: true }),
            ItemCode: new FormControl('', Validators.required),
            ItemDescription: new FormControl({ value: '', disabled: true }, Validators.required),
            UoMEntry: new FormControl('', Validators.required),
            UoMCode: new FormControl('', Validators.required),
            Quantity: new FormControl(0, [Validators.min(0), Validators.max(999999), Validators.required]),
            Price: new FormControl(0, [Validators.min(0), Validators.max(999999999), Validators.required]),
            TotalAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TaxGroupCode: new FormControl(''),
            TaxGroupName: new FormControl(''),
            TaxRate: new FormControl({ value: 0, disabled: true }, Validators.required),
            TaxAmount: new FormControl({ value: 0, disabled: true }, Validators.required),
            TotalAmountAfterTax: new FormControl({ value: 0, disabled: true }, Validators.required),
            WarehouseCode: new FormControl('', Validators.required),
            WarehouseName: new FormControl('', Validators.required),
            CurrencyCode: new FormControl('', Validators.required),
            SODUDFs: new FormGroup({}),
        });
    }

    async getSOUDFs(tableName: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableName, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers('ORDR', el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }

    async getSODUDFs(tableName: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableName, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers('RDR1', el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('[@' + el.rTable + ']', el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }
}

export class UDFLogic extends UdfService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    // async getUDFs(tableId: string, formId: string, itemId: string, isTitleTable: boolean) {    
    //   let udfs = await this.GetUDFs(tableId, formId, itemId, isTitleTable) as IUDF[];
    //   (udfs as IUDF[]).forEach(async (el) => {
    //     if (el.controlType === 'DD')
    //       el.opts = (await this.GetUDFsDropdownMembers(tableId, el.fieldID.toString()) as IDropdownMember[]);
    //     else if (el.controlType === 'DDRT')
    //       el.opts = (await this.GetUDFsDropdownMembers('@' + el.rTable, el.fieldID.toString()) as IDropdownMember[]);
    //   });
    //   return udfs;
    // }
    async getUDFs(tableId: string, isTitleTable: boolean) {
        let udfs = await this.GetUDFs(tableId, isTitleTable) as IUDF[];
        (udfs as IUDF[]).forEach(async (el) => {
            if (el.controlType === 'DD')
                el.opts = (await this.GetUDFsDropdownMembers(tableId, el.fieldID.toString()) as IDropdownMember[]);
            else if (el.controlType === 'DDRT')
                el.opts = (await this.GetUDFsDropdownMembers('@' + el.rTable, el.fieldID.toString()) as IDropdownMember[]);
        });
        return udfs;
    }

    async getAllPurchaseOrderUDFs() {
        return await this.getPurchaseOrderUDFs() as IUDFWithMapping[];
    }

    async syncAllPurchaseOrderUDFs() {
        return await this.syncPurchaseOrderUDFs();
    }
}

export class VATGroupLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllVatGroups(category: string) {
        let vatGroups = await this.getVatGroups(category) as IVATGroup[];
        console.log('VAT Groups: ' + vatGroups.length);
        return vatGroups;
    }

    getVatGroupPlaceHolder(vatGroups: any) {
        return vatGroups[GlobalFuncs.getRandomNumber(vatGroups.length)].taxGroupName;
    }
}

export class WarehouseLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllWarehousesByItemCode(branchId: number, itemCode: string) {
        let warehouses = await this.getWarehousesByItemCode(branchId, itemCode) as IWarehouse[];
        console.log('Warehouses: ' + warehouses.length);
        return warehouses;
    }

    getWarehousePlaceHolder(warehouses: any) {
        if (warehouses.length > 0)
            return warehouses[GlobalFuncs.getRandomNumber(warehouses.length)].whsName;
        else console.log('Warehouse length is 0.');
    }
}

export class UoMLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllActiveUoMs() {
        let uoms = await this.getActiveUoMs() as IUoM[];
        // let filteredUoMs: IUoM[] = [];
        // uoms.find((x) => {
        //     if (x.uomCode === 'Lbs' || x.uomCode === 'Kgs')
        //         filteredUoMs.push(x);
        // });
        console.log('UoMs: ' + uoms.length);
        return uoms;
    }

    async getUoMCodeByUoMEntry(uomEntry:number){
        let uoms = await this.getAllActiveUoMs() as IUoM[];
        return uoms.find((x) => { return x.uomEntry === uomEntry })?.uomCode;
    }
}

export class PackingCodeLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllActiveSOPackingCodes() {
        let packingCodes = await this.GetSOPackingCodes() as IPackingCode[];        
        console.log('UoMs: ' + packingCodes.length);
        return packingCodes;
    }
}

export class VendorLogic extends MasterService {
    constructor() {
        super(AppInjector.get(HttpClient));
    }

    async getAllVendors(groupType: string) {
        let vendors = await this.getVendorGroups(groupType) as IVendorGroup[];
        console.log('Vendors: ' + vendors.length);
        return vendors;
    }

    getVendorPlaceHolder(vendors: any) {
        if (vendors.length > 0)
            return vendors[GlobalFuncs.getRandomNumber(vendors.length)].whsName;
        else console.log('Vendors length is 0.');
    }
}

export class FormLogic {
    // 👇️ format as "YYYY-MM-DD hh:mm:ss"
    // You can tweak the format easily
    formatDate2(date: Date) {
        return (
            [
                date.getFullYear(),
                this.padTo2Digits(date.getMonth() + 1),
                this.padTo2Digits(date.getDate()),
            ].join('.') +
            ' ' +
            [
                this.padTo2Digits(date.getHours()),
                this.padTo2Digits(date.getMinutes()),
                this.padTo2Digits(date.getSeconds()),
            ].join(':')
        );
    }

    // ✅ Defining a reusable function
    private padTo2Digits(num: number) {
        return num.toString().padStart(2, '0');
    }

    // const result = formatDate(new Date());
    // console.log(result); //  👉️ "2023-01-22 15:18:23"
}