const gate = { lat: 24.9684, lng: 121.1947 };

export const DEMO_SHOPS = [
  {
    id: "noodle-corner", name: "轉角麵所", address: "中央大學校內・示範資料", location: { lat: 24.9692, lng: 121.1929 }, averageSpend: 95,
    categories: ["noodle"], weeklyHours: [{ start: "11:00", end: "20:30" }, { start: "11:00", end: "20:30" }, { start: "11:00", end: "20:30" }, { start: "11:00", end: "20:30" }, { start: "11:00", end: "20:30" }, { start: "12:00", end: "19:00" }, null],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "n1", name: "招牌乾拌麵", price: 85, category: "麵食", note: "可調整辣度", available: true }, { id: "n2", name: "餛飩湯麵", price: 105, category: "麵食", note: "", available: true }],
    studentOffer: { active: true, title: "憑學生證免費加溏心蛋", description: "內用消費滿 NT$80，結帳前出示學生證與 App 優惠碼。", code: "NCU-EGG-01" }, reviews: []
  },
  {
    id: "grain-and-day", name: "禾日飯堂", address: "中央大學校內・示範資料", location: { lat: 24.9701, lng: 121.1954 }, averageSpend: 125,
    categories: ["rice"], weeklyHours: [{ start: "10:30", end: "19:30" }, { start: "10:30", end: "19:30" }, { start: "10:30", end: "19:30" }, { start: "10:30", end: "19:30" }, { start: "10:30", end: "19:30" }, { start: "11:00", end: "15:00" }, null],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "g1", name: "香煎雞腿飯", price: 125, category: "飯食", note: "附季節配菜", available: true }, { id: "g2", name: "照燒豆腐飯", price: 110, category: "飯食", note: "", available: true }]
  },
  {
    id: "little-west", name: "小西餐桌", address: "中央大學校內・示範資料", location: { lat: 24.9676, lng: 121.1918 }, averageSpend: 175,
    categories: ["western", "rice"], weeklyHours: [{ start: "11:30", end: "20:00" }, { start: "11:30", end: "20:00" }, null, { start: "11:30", end: "20:00" }, { start: "11:30", end: "20:00" }, { start: "12:00", end: "20:00" }, { start: "12:00", end: "18:00" }],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "w1", name: "香草烤雞義大利麵", price: 185, category: "西式", note: "", available: true }, { id: "w2", name: "香煎菇菇飯", price: 165, category: "飯食", note: "素食", available: true }],
    studentOffer: { active: true, title: "學生證享 9 折", description: "內用餐點結帳享優惠，點餐前出示學生證與 App 優惠碼。", code: "NCU-90-02" }, reviews: []
  },
  {
    id: "late-bowl", name: "晚安丼屋", address: "中央大學後門商圈・示範資料", location: { lat: 24.9654, lng: 121.1971 }, averageSpend: 145,
    categories: ["rice"], weeklyHours: [{ start: "17:00", end: "01:00" }, { start: "17:00", end: "01:00" }, { start: "17:00", end: "01:00" }, { start: "17:00", end: "01:00" }, { start: "17:00", end: "02:00" }, { start: "17:00", end: "02:00" }, { start: "17:00", end: "00:30" }],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "l1", name: "炙燒豬肉丼", price: 145, category: "丼飯", note: "", available: true }, { id: "l2", name: "唐揚雞丼", price: 155, category: "丼飯", note: "", available: true }],
    studentOffer: { active: true, title: "出示學生證加送小菜", description: "每份主餐可兌換一份季節小菜，並出示 App 優惠碼。", code: "NCU-SIDE-03" }, reviews: []
  },
  {
    id: "pasta-lane", name: "巷口義麵", address: "中央大學後門商圈・示範資料", location: { lat: 24.9663, lng: 121.1988 }, averageSpend: 150,
    categories: ["western", "noodle"], weeklyHours: [{ start: "11:30", end: "21:00" }, { start: "11:30", end: "21:00" }, { start: "11:30", end: "21:00" }, { start: "11:30", end: "21:00" }, { start: "11:30", end: "21:30" }, { start: "12:00", end: "21:30" }, null],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "p1", name: "番茄紅醬義大利麵", price: 145, category: "西式", note: "", available: true }, { id: "p2", name: "奶油野菇筆管麵", price: 155, category: "西式", note: "", available: true }]
  },
  {
    id: "noodle-night", name: "夜市牛肉麵", address: "中央大學後門商圈・示範資料", location: { lat: 24.9649, lng: 121.1958 }, averageSpend: 160,
    categories: ["noodle"], weeklyHours: [{ start: "17:00", end: "02:00" }, { start: "17:00", end: "02:00" }, { start: "17:00", end: "02:00" }, { start: "17:00", end: "02:00" }, { start: "17:00", end: "02:30" }, { start: "17:00", end: "02:30" }, { start: "17:00", end: "01:00" }],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "nn1", name: "紅燒牛肉麵", price: 170, category: "麵食", note: "", available: true }, { id: "nn2", name: "清燉牛肉麵", price: 175, category: "麵食", note: "", available: false }]
  },
  {
    id: "garden-cafe", name: "青禾小食堂", address: "中央大學校內・示範資料", location: { lat: 24.9714, lng: 121.1935 }, averageSpend: 78,
    categories: ["rice", "noodle"], weeklyHours: [{ start: "08:00", end: "17:00" }, { start: "08:00", end: "17:00" }, { start: "08:00", end: "17:00" }, { start: "08:00", end: "17:00" }, { start: "08:00", end: "17:00" }, { start: "09:00", end: "14:00" }, null],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "gh1", name: "家常滷肉飯", price: 70, category: "飯食", note: "", available: true }, { id: "gh2", name: "乾麵加蛋", price: 75, category: "麵食", note: "", available: true }],
    studentOffer: { active: true, title: "學生證主食免費加量", description: "限內用主食加量一次，點餐時出示學生證與 App 優惠碼。", code: "NCU-MORE-04" }, reviews: []
  },
  {
    id: "corner-pizza", name: "小圓角披薩", address: "中央大學後門商圈・示範資料", location: { lat: 24.9636, lng: 121.1997 }, averageSpend: 220,
    categories: ["western"], weeklyHours: [{ start: "16:00", end: "22:00" }, { start: "16:00", end: "22:00" }, { start: "16:00", end: "22:00" }, { start: "16:00", end: "22:00" }, { start: "16:00", end: "23:00" }, { start: "12:00", end: "23:00" }, { start: "12:00", end: "21:00" }],
    temporaryStatus: "none", temporaryStatusDate: null, published: true, updatedAt: new Date().toISOString(),
    menuItems: [{ id: "cp1", name: "瑪格麗特披薩", price: 210, category: "披薩", note: "個人尺寸", available: true }, { id: "cp2", name: "烤蔬菜披薩", price: 230, category: "披薩", note: "", available: true }]
  }
];

export const CAMPUS_GATE = gate;
export const CATEGORY_LABELS = { noodle: "麵類", rice: "飯類", western: "西餐" };
export const WEEKDAYS = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
