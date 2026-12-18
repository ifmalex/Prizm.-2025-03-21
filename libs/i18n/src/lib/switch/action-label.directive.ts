import { computed, Directive, inject, InjectionToken, Input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PrizmLanguageSwitcher } from './language-switcher.service';
import { PrizmLanguageName } from '../interfaces/language-names';

const english = {
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  close: 'Close',
  clear: 'Clear',
  expand: 'Expand',
  collapse: 'Collapse',
  toggle: 'Toggle',
  next: 'Next',
  previous: 'Previous',
  first: 'First page',
  last: 'Last page',
  add: 'Add',
  remove: 'Remove',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save',
  confirm: 'Confirm',
  cancel: 'Cancel',
  search: 'Search',
  filter: 'Filter',
  settings: 'Settings',
  more: 'More actions',
  calendar: 'Choose date',
  month: 'Choose month',
  time: 'Choose time',
  increase: 'Increase',
  decrease: 'Decrease',
  back: 'Go back',
  sort: 'Sort column',
  move: 'Move',
  pin: 'Pin',
  unpin: 'Unpin',
  copy: 'Copy',
  retry: 'Retry upload',
  preview: 'Preview file',
  upload: 'Upload',
  status: 'Field status',
  user: 'User card example',
  customIcon: 'Custom icon example',
  select: 'Select item',
  navigation: 'Open navigation',
  hierarchy: 'Hierarchy view',
  rubricator: 'Rubricator view',
  folder: 'Folder view',
  home: 'Go to home',
  root: 'Go to root',
  parent: 'Go to parent',
  collapseAll: 'Collapse all',
};
const russian: Record<keyof typeof english, string> = {
  showPassword: 'Показать пароль',
  hidePassword: 'Скрыть пароль',
  close: 'Закрыть',
  clear: 'Очистить',
  expand: 'Развернуть',
  collapse: 'Свернуть',
  toggle: 'Переключить',
  next: 'Далее',
  previous: 'Назад',
  first: 'Первая страница',
  last: 'Последняя страница',
  add: 'Добавить',
  remove: 'Удалить',
  edit: 'Изменить',
  delete: 'Удалить',
  save: 'Сохранить',
  confirm: 'Подтвердить',
  cancel: 'Отменить',
  search: 'Поиск',
  filter: 'Фильтр',
  settings: 'Настройки',
  more: 'Другие действия',
  calendar: 'Выбрать дату',
  month: 'Выбрать месяц',
  time: 'Выбрать время',
  increase: 'Увеличить',
  decrease: 'Уменьшить',
  back: 'Вернуться',
  sort: 'Сортировать столбец',
  move: 'Переместить',
  pin: 'Закрепить',
  unpin: 'Открепить',
  copy: 'Копировать',
  retry: 'Повторить загрузку',
  preview: 'Предпросмотр файла',
  upload: 'Загрузить',
  status: 'Состояние поля',
  user: 'Пример карточки пользователя',
  customIcon: 'Пример пользовательской иконки',
  select: 'Выбрать элемент',
  navigation: 'Открыть навигацию',
  hierarchy: 'Иерархический вид',
  rubricator: 'Рубрикатор',
  folder: 'Вид папок',
  home: 'На главную',
  root: 'В корень',
  parent: 'К родителю',
  collapseAll: 'Свернуть всё',
};
export type PrizmActionLabel = keyof typeof english;
export type PrizmLocalizedActionLabel = { english: string } & Partial<Record<PrizmLanguageName, string>>;
export const PRIZM_ACTION_LABELS = new InjectionToken<
  Partial<Record<PrizmLanguageName, Partial<Record<PrizmActionLabel, string>>>>
>('Prizm accessible action labels', {
  providedIn: 'root',
  factory: () => ({ english, russian }),
});

/** An explicit action name for icon-only controls; consumers can override language dictionaries. */
@Directive({ selector: '[prizmActionLabel]', host: { '[attr.aria-label]': 'label()' } })
export class PrizmActionLabelDirective {
  private readonly language = signal<PrizmLanguageName>('english');
  private readonly action = signal<PrizmActionLabel | PrizmLocalizedActionLabel>('toggle');
  private readonly dictionary = inject(PRIZM_ACTION_LABELS);
  protected readonly label = computed(() => {
    const action = this.action();
    const lang = this.language();
    return typeof action === 'string'
      ? (this.dictionary[lang]?.[action] ?? (lang === 'russian' ? russian[action] : english[action]))
      : (action[lang] ?? action.english);
  });
  @Input({ required: true }) set prizmActionLabel(value: PrizmActionLabel | PrizmLocalizedActionLabel) {
    this.action.set(value);
  }
  constructor() {
    inject(PrizmLanguageSwitcher)
      .language$.pipe(takeUntilDestroyed())
      .subscribe(language => this.language.set(language));
  }
}
