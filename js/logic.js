const TIME_ZONE = "Asia/Taipei";
const DAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

export function taipeiClock(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return { day: DAY_INDEX[values.weekday], minute: Number(values.hour) * 60 + Number(values.minute) };
}

export function taipeiDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function minuteOf(value) {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return NaN;
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function spansInterval(interval, minute, previousDay = false) {
  const start = minuteOf(interval?.start);
  const end = minuteOf(interval?.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start === end) return false;
  if (start < end) return !previousDay && minute >= start && minute < end;
  return previousDay ? minute < end : minute >= start;
}

export function isShopOpen(shop, at = new Date()) {
  if (shop.temporaryStatus === "paused") return false;
  if (shop.temporaryStatus === "closedToday" && shop.temporaryStatusDate === taipeiDateKey(at)) return false;
  const { day, minute } = taipeiClock(at);
  const hours = shop.weeklyHours || [];
  const previous = (day + 6) % 7;
  return spansInterval(hours[day], minute) || spansInterval(hours[previous], minute, true);
}

export function distanceKm(from, to) {
  if (!from || !to || !Number.isFinite(from.lat) || !Number.isFinite(from.lng)) return Number.POSITIVE_INFINITY;
  const radians = (degrees) => degrees * Math.PI / 180;
  const latDelta = radians(to.lat - from.lat);
  const lngDelta = radians(to.lng - from.lng);
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(lngDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function filterAndSortShops(shops, filters, origin, at = new Date()) {
  return shops.filter((shop) => {
    if (!shop.published) return false;
    if (filters.budget === "under80" && shop.averageSpend > 80) return false;
    if (filters.budget === "81to150" && !(shop.averageSpend > 80 && shop.averageSpend <= 150)) return false;
    if (filters.budget === "over150" && shop.averageSpend <= 150) return false;
    if (filters.categories.length && !filters.categories.some((category) => shop.categories.includes(category))) return false;
    if (filters.openOnly && !isShopOpen(shop, at)) return false;
    return true;
  }).map((shop) => ({ ...shop, distance: distanceKm(origin, shop.location) }))
    .sort((a, b) => a.distance - b.distance);
}

export function mapsUrl(shop) {
  const query = encodeURIComponent(`${shop.name} ${shop.address}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function formatDistance(distance) {
  if (!Number.isFinite(distance)) return "距離未知";
  if (distance < 1) return `${Math.round(distance * 1000)} 公尺`;
  return `${distance.toFixed(1)} 公里`;
}

export function formatDateTime(value) {
  if (!value) return "尚無更新紀錄";
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).format(new Date(value));
}
