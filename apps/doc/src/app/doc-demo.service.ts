import { Injectable } from '@angular/core';
import { PrizmDocDemoAbstractService, PrizmDocDemoMainVersion } from '@prizm-ui/doc';

@Injectable()
export class DocDemoService extends PrizmDocDemoAbstractService {
  public override get onlineAvailable(): boolean { return false; }

  public open(_title: string, _version: PrizmDocDemoMainVersion, _content: { ts: string; html: string; less?: string }): void {
    throw new Error('Angular 22 examples use local Prizm archives. Follow the Angular 22 migration guide; published Angular 14–18 packages cannot run this source.');
  }
}
