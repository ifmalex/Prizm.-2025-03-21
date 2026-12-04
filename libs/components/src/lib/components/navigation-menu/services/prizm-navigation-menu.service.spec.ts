import { DEFAULT_SEARCH_CONFIG, DEFAULT_SETTINGS } from '../defaults';
import { PrizmNavigationMenuItem } from '../interfaces';
import { PrizmNavigationMenuService } from './prizm-navigation-menu.service';

describe('PrizmNavigationMenuService expandedItemsMap', () => {
  let service: PrizmNavigationMenuService<PrizmNavigationMenuItem>;
  const item: PrizmNavigationMenuItem = { text: 'Parent', children: [{ text: 'Child' }] };

  beforeEach(() => {
    service = new PrizmNavigationMenuService(DEFAULT_SEARCH_CONFIG, DEFAULT_SETTINGS);
  });

  it('applies a map received after the group items have registered', () => {
    service.registerGroupItems('group', [item]);
    service.registerExpandedItemsMap(new Map([[item, true]]));
    expect(service.internalExpandedItemsMap.get(service.getInternalItem(item))).toBe(true);
  });

  it('applies a map received before the group items have registered', () => {
    service.registerExpandedItemsMap(new Map([[item, true]]));
    expect(service.internalExpandedItemsMap.has(undefined as never)).toBe(false);
    service.registerGroupItems('group', [item]);
    expect(service.internalExpandedItemsMap.get(service.getInternalItem(item))).toBe(true);
  });

  it('removes previous expanded entries when the external map is replaced', () => {
    service.registerGroupItems('group', [item]);
    service.registerExpandedItemsMap(new Map([[item, true]]));
    service.registerExpandedItemsMap(new Map());
    expect(service.internalExpandedItemsMap.size).toBe(0);
  });
});
