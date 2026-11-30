// Public menu settings. Recipes are never included in this file.
import config from './generated/home-settings.json';
export type MenuItem = { name: string; photo?: string; temperature?: boolean };
export const colorTwin = config.menu.colorTwin;
export const juices: MenuItem[] = config.menu.juices;
export const foods: MenuItem[] = config.menu.foods;
