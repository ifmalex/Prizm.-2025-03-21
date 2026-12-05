import { HttpBackend, HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { InternationalizationModule } from '../../how-to-work/internationalization/internationalization.module';
import { PrizmFileUploadExampleModule } from './file-upload-example.module';

describe('file upload HTTP provider migration', () => {
  it.each([PrizmFileUploadExampleModule, InternationalizationModule])(
    'keeps %p upload simulation without reaching the network',
    moduleType =>
      fakeAsync(() => {
        TestBed.configureTestingModule({
          imports: [moduleType],
          providers: [provideRouter([])],
        });
        const backend = jest.spyOn(TestBed.inject(HttpBackend), 'handle');
        const events: HttpEvent<unknown>[] = [];
        const subscription = TestBed.inject(HttpClient)
          .post('/fakeFileUpload', new Blob(['test']), { observe: 'events', reportProgress: true })
          .subscribe(event => events.push(event));
        tick(50);
        expect(events.some(event => event.type === HttpEventType.UploadProgress)).toBe(true);
        expect(backend).not.toHaveBeenCalled();
        subscription.unsubscribe();
      })()
  );
});
