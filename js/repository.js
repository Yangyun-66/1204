import { DEMO_SHOPS } from "./mock-data.js";

const STORAGE_KEY = "campus-food-demo-shops-v1";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export class MockShopRepository {
  async list() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      const initial = clone(DEMO_SHOPS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return clone(DEMO_SHOPS);
    }
  }

  async get(id) {
    return (await this.list()).find((shop) => shop.id === id) ?? null;
  }

  async save(shop) {
    const shops = await this.list();
    const now = new Date().toISOString();
    const next = { ...shop, updatedAt: now };
    const index = shops.findIndex((item) => item.id === shop.id);
    if (index === -1) shops.unshift(next);
    else shops[index] = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shops));
    return next;
  }

  async update(id, patch) {
    const current = await this.get(id);
    if (!current) throw new Error("找不到這間店家");
    return this.save({ ...current, ...patch });
  }
}

export const shopRepository = new MockShopRepository();
