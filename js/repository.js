import { DEMO_SHOPS } from "./mock-data.js?v=student-offers-reviews-2";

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
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error("店家資料格式不正確");
      const demoById = new Map(DEMO_SHOPS.map((shop) => [shop.id, shop]));
      const shops = parsed.map((shop) => {
        const defaults = demoById.get(shop.id);
        return {
          ...defaults,
          ...shop,
          studentOffer: shop.studentOffer && typeof shop.studentOffer === "object" ? shop.studentOffer : defaults?.studentOffer ?? null,
          reviews: Array.isArray(shop.reviews) ? shop.reviews : []
        };
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shops));
      return shops;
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
    const index = shops.findIndex((item) => item.id === shop.id);
    const previous = index === -1 ? null : shops[index];
    const next = {
      ...previous,
      ...shop,
      studentOffer: "studentOffer" in shop ? shop.studentOffer : previous?.studentOffer ?? null,
      reviews: Array.isArray(shop.reviews) ? shop.reviews : previous?.reviews || [],
      updatedAt: now
    };
    if (index === -1) shops.unshift(next);
    else shops[index] = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shops));
    return next;
  }

  async addReview(id, review) {
    const shops = await this.list();
    const index = shops.findIndex((shop) => shop.id === id);
    if (index === -1) throw new Error("找不到這間店家");
    shops[index] = { ...shops[index], reviews: [...(shops[index].reviews || []), review] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shops));
    return review;
  }

  async update(id, patch) {
    const current = await this.get(id);
    if (!current) throw new Error("找不到這間店家");
    return this.save({ ...current, ...patch });
  }
}

export const shopRepository = new MockShopRepository();
