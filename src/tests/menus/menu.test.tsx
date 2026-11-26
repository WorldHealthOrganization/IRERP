import { menus } from '@/data/menu';

describe('menus structure', () => {
  test('top-level menu groups exist', () => {
    const expectedGroups = [
      'Dashboard',
      'Meetings',
      'Research',
      'Settings',
      'Members',
      'Reports',
      'Tasks',
    ];

    expectedGroups.forEach((group) => {
      expect(menus).toHaveProperty(group);
      expect(Array.isArray(menus[group])).toBe(true);
    });
  });

  test('menu items have required properties', () => {
    // Check top-level menus in Dashboard group
    menus.Dashboard.forEach((menu) => {
      expect(menu).toHaveProperty('id');
      expect(menu).toHaveProperty('key');
      expect(menu).toHaveProperty('label');
      expect(menu).toHaveProperty('path');
      expect(menu).toHaveProperty('sub_menu');
      expect(Array.isArray(menu.sub_menu)).toBe(true);
    });
  });

  test('nested sub_menu items are correct', () => {
    const dashboardFirst = menus.Dashboard[0];
    expect(dashboardFirst.sub_menu.length).toBeGreaterThan(0);

    const firstSubMenu = dashboardFirst.sub_menu[0];
    expect(firstSubMenu).toHaveProperty('id');
    expect(firstSubMenu).toHaveProperty('key');
    expect(firstSubMenu).toHaveProperty('label');
    expect(Array.isArray(firstSubMenu.sub_menu)).toBe(true);

    // Check deeper nested menu
    if (firstSubMenu.sub_menu.length > 0) {
      const nestedMenu = firstSubMenu.sub_menu[0];
      expect(nestedMenu).toHaveProperty('id');
      expect(nestedMenu).toHaveProperty('key');
      expect(nestedMenu).toHaveProperty('label');
      expect(nestedMenu.sub_menu).toEqual([]);
    }
  });

  test('related_roles are arrays if present', () => {
    Object.values(menus)
      .flat()
      .forEach((menu) => {
        if (menu.related_roles !== undefined) {
          expect(Array.isArray(menu.related_roles)).toBe(true);
        }
      });
  });
});
