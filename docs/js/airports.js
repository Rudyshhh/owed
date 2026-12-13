// Where airports are, which country each belongs to, and how far apart they lie.
const EARTH_KM = 6371.009;

/** The public airport list, loaded once, with the lookups the rules need. */
export class Airports {
  /** @param {{airports: Array}} data the contents of data/airports.json */
  constructor(data) {
    this.list = data.airports.map(([iata, name, place, country, region, lat, lon, size]) => ({ iata, name, city: place.replace(/\s*\(.*\)$/, ""), country, region, lat, lon, size }));
    this.byCode = new Map(this.list.map((a) => [a.iata, a]));
    for (const a of this.list) a.key = fold(`${a.iata} ${a.city} ${a.name}`);
  }

  static async load(url = new URL("../data/airports.json", import.meta.url)) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`The airport list did not load (${response.status}).`);
    return new Airports(await response.json());
  }

  get(code) {
    return this.byCode.get(String(code || "").trim().toUpperCase()) || null;
  }

  /** Airports matching what somebody typed: exact code first, then city, then name; big airports before small ones. */
  search(text, limit = 8) {
    const q = fold(text).trim();
    if (!q) return [];
    const score = (a) => {
      if (a.iata.toLowerCase() === q) return 100;
      const city = fold(a.city);
      if (city === q) return 80 + a.size;
      if (city.startsWith(q)) return 60 + a.size;
      if (a.iata.toLowerCase().startsWith(q)) return 40 + a.size;
      if (q.split(/\s+/).every((word) => a.key.includes(word))) return 20 + a.size;
      return 0;
    };
    return this.list.map((a) => [score(a), a]).filter(([s]) => s > 0).sort((x, y) => y[0] - x[0] || x[1].city.localeCompare(y[1].city)).slice(0, limit).map(([, a]) => a);
  }
}

const fold = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Great-circle distance in whole kilometres. */
export function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const p = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return Math.round(2 * EARTH_KM * Math.asin(Math.sqrt(p)));
}
