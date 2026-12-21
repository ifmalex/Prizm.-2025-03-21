import { TestBed } from '@angular/core/testing';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { Library } from './library';
describe('Избранное и настройки', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });
  it('сохраняет и удаляет известную песню без дубликатов', () => {
    const state = TestBed.inject(Library);
    state.toggle('kino-sun');
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem('accordnik.preferences.v1')!).favorites).toEqual([
      'kino-sun',
    ]);
    state.toggle('kino-sun');
    state.toggle('unknown');
    TestBed.tick();
    expect(state.count()).toBe(0);
  });
  it('восстанавливает только допустимые уникальные ids и тему', () => {
    localStorage.setItem(
      'accordnik.preferences.v1',
      JSON.stringify({ favorites: ['kino-sun', 'kino-sun', 'unknown'], theme: 'dark' }),
    );
    const state = TestBed.inject(Library);
    TestBed.tick();
    expect(state.favorites()).toEqual(['kino-sun']);
    expect(state.theme()).toBe('dark');
  });
  it('продолжает работать при недоступном хранилище', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw Error('Storage unavailable');
    });
    const state = TestBed.inject(Library);
    state.toggle('kino-sun');
    TestBed.tick();
    expect(state.count()).toBe(1);
    expect(state.storageAvailable()).toBe(false);
  });
});
