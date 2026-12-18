import { PrizmDocDemoMainVersion } from './model';

export abstract class PrizmDocDemoAbstractService {
  /** Whether the configured service can install the examples' actual package line online. */
  public get onlineAvailable(): boolean { return true; }

  public abstract open(
    title: string,
    version: PrizmDocDemoMainVersion,
    mainContent: {
      ts: string;
      html: string;
      less?: string;
    }
  ): void;
}
