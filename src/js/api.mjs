export default class API {

  static OpenStreetMap_API = "https://nominatim.openstreetmap.org/search";
  static OSRM_API = "https://router.project-osrm.org/route/v1/driving";

  static async getCoordinate(address) {
    const url = `${API.OpenStreetMap_API}?q=${encodeURIComponent(address)}&format=json&limit=1`;
    const res = await fetch(url, {
        headers: { "User-Agent": "honpack-manager" }
    });
    if (!res.ok) throw new Error("Fail to connect to OpenStreetMap");
    const data = await res.json();
    if (data.length === 0) throw new Error(`No found ${address}`);
    return { lat: data[0].lat, lon: data[0].lon };
  }

  static async getDistance(origin, to) {
    const a = await API.getCoordinate(origin);
    const b = await API.getCoordinate(to);

    console.log("a", a, "\nb",b)

    const url = `${API.OSRM_API}/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to connect to OSRM");
    const data = await res.json();
    console.log(data);
    if (data.code !== "Ok") throw new Error("OSRM could not calculate the route");
    const route = data.routes[0];
    return route;
  }
}
