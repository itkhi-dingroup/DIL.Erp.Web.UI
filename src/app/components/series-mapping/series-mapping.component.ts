import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { ISeries, IVendorGroup } from './../../shared/erp-models';
import { MasterService } from './../../shared/master.service';
import { ObjectConf } from 'src/app/shared/configuration-models';
import { Component, OnInit } from '@angular/core';
import { AppInjector } from 'src/app/app.module';
import { ConfigurationService } from 'src/app/shared/configuration.service';
import { Subscription } from 'rxjs';
import { SeriesLogic, VendorLogic } from 'src/app/common/BizLogics';

@Component({
  selector: 'app-series-mapping',
  templateUrl: './series-mapping.component.html',
  styleUrls: ['./series-mapping.component.css']
})
export class SeriesMappingComponent implements OnInit {
  _confObjects: ObjectConf[] = [];
  _series: ISeries[] = [];
  _objectsToMap: any[] = [];

  _confSvc;
  _masterSvc;
  _confObjectSub: Subscription;
  _selectedObjectCode: string = '';
  _seriesLogic: SeriesLogic
  _vendorLogic: VendorLogic

  constructor() {
    this._confSvc = AppInjector.get(ConfigurationService);
    this._masterSvc = AppInjector.get(MasterService);
    this._confObjectSub = Subscription.EMPTY;
    this._seriesLogic = new SeriesLogic();
    this._vendorLogic = new VendorLogic();
  }

  async ngOnInit() {
    this._confObjectSub = this._confSvc.getConfObjects().subscribe((res) => {
      this._confObjects = res as ObjectConf[];
    });
  }

  ngOnDestroy(): void {
    this._confObjectSub.unsubscribe();
  }

  async getSelectedObject(event: any) {
    this._selectedObjectCode = event.target.value;
    this._series = await this._seriesLogic.getAllSeries(this._selectedObjectCode, LocalStorageService.getBranchId()!, 0) as ISeries[];


    if (this._selectedObjectCode === '22')
      this._objectsToMap = await this._vendorLogic.getAllVendors('S') as IVendorGroup[];
    else this._objectsToMap = await this._vendorLogic.getAllVendors('C') as IVendorGroup[];
  }

  showMapped() {
  }

  showUnmapped() {
  }

  async showAll() {
    if (this._selectedObjectCode === '22')
      this._objectsToMap = await this._vendorLogic.getAllVendors('S') as IVendorGroup[];
    else this._objectsToMap = await this._vendorLogic.getAllVendors('C') as IVendorGroup[];
  }

}