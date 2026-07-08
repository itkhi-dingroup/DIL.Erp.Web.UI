import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { NavigationService } from 'src/app/shared/navigation.service';
import { ISeries, IUDFWithMapping } from 'src/app/shared/erp-models';
import { Component } from '@angular/core';
import { SeriesLogic, UDFLogic } from 'src/app/common/BizLogics';

@Component({
  selector: 'app-udf-list',
  templateUrl: './udf-list.component.html',
  styleUrls: ['./udf-list.component.css']
})
export class UDFListComponent {
  udfs: IUDFWithMapping[] = [];
  selectedUDFs: number[] = [];
  series: ISeries[] = []
  selectedUdf: string = 'UDF Name';
  selectedObject: string = 'Object Name';
  _objectCode: string = '22';
  _seriesLogic:SeriesLogic;
  _udfLogic: UDFLogic;

  constructor(private navSvc: NavigationService) {
    this._seriesLogic = new SeriesLogic();
    this._udfLogic = new UDFLogic();
  }

  async ngOnInit() {
   this.series = await this._seriesLogic.getAllSeries(this._objectCode, LocalStorageService.getBranchId()!, 0)as ISeries[];   
    this.loadUDFs();
  }

  async loadUDFs() {
    debugger;
    this.udfs = await this._udfLogic.getAllPurchaseOrderUDFs() as IUDFWithMapping[];
    console.log(this.udfs)
  }

  async loadUnmappedUDFs() {
    debugger;
    let udfs = await this._udfLogic.getAllPurchaseOrderUDFs() as IUDFWithMapping[];
    this.udfs = udfs.filter(x => x.groupCode === null && x.itmsGrpCode === null && x.series === null).sort((x, y) => (x.tableID > y.tableID) ? -1 : 1) as IUDFWithMapping[];
    console.log(this.udfs)
  }

  async loadMappedUDFs() {
    debugger;
    let udfs = await this._udfLogic.getAllPurchaseOrderUDFs() as IUDFWithMapping[];
    this.udfs = udfs.filter(x => x.groupCode !== null || x.itmsGrpCode !== null || x.series !== null).sort((x, y) => (x.tableID > y.tableID) ? -1 : 1) as IUDFWithMapping[];
  }

  async mapUDFs() {
    debugger;
    this.navSvc.navigateToUDF();
  }

  async syncUDFs() {
    this._udfLogic.syncAllPurchaseOrderUDFs();
    setTimeout(() => {
      this.loadUDFs();
      console.log('syncUDFs');
    }, 1000);
  }

  addOrRemovePOId(poId: number) {
    if (this.selectedUDFs.length > 0)
      this.selectedUDFs.sort();
    if (poId > 0) {
      let poIdIndex = this.selectedUDFs.indexOf(poId);
      if (poIdIndex < 0)
        this.selectedUDFs.push(poId);
      else this.selectedUDFs.splice(poIdIndex, 1);
    }
  }
}