import { HttpEvent, HttpEventType, HttpClient } from '@angular/common/http';
import { Component, ChangeDetectionStrategy, OnDestroy, signal, inject, DestroyRef } from '@angular/core';
import {
  PrizmActionEvent,
  PrizmFilesProgress,
  PrizmFileValidationErrors,
  PrizmToastService,
} from '@prizm-ui/components';

import { TuiRawLoaderContent } from '@taiga-ui/addon-doc';
import { BehaviorSubject } from 'rxjs';
import { getMultiMockFiles } from './files.utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  templateUrl: './file-upload-example.component.html',
  styleUrls: ['./file-upload-example.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class PrizmFileUploadExampleComponent implements OnDestroy {
  readonly basic: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/basic/basic.component.raw.generated"),
    HTML: import("./examples/basic/basic.component.html.raw.generated"),
  };

  readonly autoUpload: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/auto-upload/auto-upload.component.raw.generated"),
    HTML: import("./examples/auto-upload/auto-upload.component.html.raw.generated"),
  };

  readonly exampleI18n: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/i18n/file-upload-i18n-example.component.ts.raw.generated"),
    HTML: import("./examples/i18n/file-upload-i18n-example.component.html.raw.generated"),
  };

  readonly exampleInForm: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/file-upload-in-form/file-upload-in-form-example.component.ts.raw.generated"),
    HTML: import("./examples/file-upload-in-form/file-upload-in-form-example.component.html.raw.generated"),
  };

  readonly exampleWithInitFiles: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/file-upload-with-init-files/file-upload-with-init-files.component.ts.raw.generated"),
    HTML: import("./examples/file-upload-with-init-files/file-upload-with-init-files.component.html.raw.generated"),
  };

  readonly exampleCustomActions: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/file-upload-custom-actions/file-upload-custom-actions.component.ts.raw.generated"),
    HTML: import("./examples/file-upload-custom-actions/file-upload-custom-actions.component.html.raw.generated"),
  };

  readonly setupModule: TuiRawLoaderContent = import("./examples/setup-module.md.raw.generated");

  userContentRu = 'текст пользователя';
  userContentEng = 'user text';

  accept = 'image/*';
  acceptVariants: Array<string> = ['image/*', '.pdf', '.doc, .docx'];

  maxFileSize = 1e6;
  maxFilesCount = 3;
  public multiple = true;

  progress$$ = new BehaviorSubject<PrizmFilesProgress>({});
  initFiles = signal<File[]>([]);
  initFilesVariants = signal<Array<File[]>>([[]]);
  files: Array<File> = [];
  disabled = false;

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly toastService: PrizmToastService,
    private http: HttpClient
  ) {
    getMultiMockFiles().then(files => {
      this.initFilesVariants.update(fs => {
        fs.push(files);
        return fs;
      });
    });
  }

  public onFilesChange(files: Array<File>): void {
    this.files = files;
  }

  public onFilesValidationErrors(errors: { [key: string]: PrizmFileValidationErrors }): void {
    for (const filename of Object.keys(errors)) {
      this.toastService.create(JSON.stringify(errors[filename]), {
        title: `Файл ${filename} не прошел валидацию`,
        appearance: 'warning',
        timer: 5000,
      });
    }
  }

  public onFilesCountError(fileNames: Array<string>): void {
    this.toastService.create(`Файлы ${fileNames.join(' ,')} не были добавлены`, {
      title: `Максимальное количество файлов превышено`,
      appearance: 'warning',
      timer: 5000,
    });
  }

  public send(): void {
    this.disabled = true;
    const formData = new FormData();
    for (const file of this.files) {
      formData.append(file.name, file);
    }

    this.http
      .post('/fakeFileUpload', formData, {
        reportProgress: true,
        observe: 'events',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(
        (event: HttpEvent<any>) => {
          switch (event.type) {
            case HttpEventType.Sent:
              break;
            case HttpEventType.Response: {
              this.disabled = false;

              if (event.status >= 200 && event.status < 300) {
                for (const file of this.files) {
                  this.progress$$.next({
                    ...this.progress$$.value,
                    [file.name]: { progress: 100, error: false },
                  });
                }
              } else {
                for (const file of this.files) {
                  this.progress$$.next({
                    ...this.progress$$.value,
                    [file.name]: { error: true },
                  });
                }
              }

              break;
            }
            case HttpEventType.UploadProgress: {
              for (const file of this.files) {
                this.progress$$.next({
                  ...this.progress$$.value,
                  [file.name]: {
                    progress: Math.round((event.loaded / (event?.total ?? 0)) * 100),
                    error: false,
                  },
                });
              }

              break;
            }
          }
        },
        error => {
          console.log(error);
        }
      );
  }

  public retry(file: File): void {
    this.disabled = true;
    const formData = new FormData();

    formData.append(file.name, file);

    this.http
      .post('/fakeFileUpload', formData, {
        reportProgress: true,
        observe: 'events',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(
        (event: HttpEvent<any>) => {
          switch (event.type) {
            case HttpEventType.Sent:
              break;
            case HttpEventType.Response: {
              this.disabled = false;

              if (event.status >= 200 && event.status < 300) {
                this.progress$$.next({
                  ...this.progress$$.value,
                  [file.name]: { progress: 100, error: false },
                });
              } else {
                this.progress$$.next({
                  ...this.progress$$.value,
                  [file.name]: { error: true },
                });
              }

              break;
            }
            case HttpEventType.UploadProgress: {
              this.progress$$.next({
                ...this.progress$$.value,
                [file.name]: {
                  progress: Math.round((event.loaded / (event.total ?? 0)) * 100),
                  error: false,
                },
              });

              break;
            }
          }
        },
        error => {
          console.log(error);
        }
      );
  }

  public ngOnDestroy(): void {
    this.progress$$.complete();
  }

  public onFileAdded(file: string): void {
    console.log('Файл добавлен', file);
  }

  public onFileRemoved(file: string): void {
    console.log('Файл удален', file);
  }

  public onActionEvent(event: PrizmActionEvent): void {
    console.log('Action event', event);
  }
}
