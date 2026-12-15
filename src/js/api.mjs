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

  static convertToMiles({ distance, duration  = 0}) {
    const {kilometers, minutes} = API.convertToKilometers({distance, duration})
    return {
        miles: (parseFloat(kilometers) * 0.621371 ).toFixed(2),
        minutes
      }
  }

  static convertToKilometers({ distance, duration = 0}) {
    return {
      kilometers: (parseFloat(distance) / 1000).toFixed(2),
      minutes: parseInt(parseInt(duration) / 60)
    };
  }

  static async getDistance(origin, to) {
    const a = await API.getCoordinate(origin);
    const b = await API.getCoordinate(to);

    const url = `${API.OSRM_API}/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to connect to OSRM");

    const data = await res.json();
    if (data.code !== "Ok") throw new Error("OSRM could not calculate the route");
    const route = data.routes[0];
    return {
      distance: route.distance,
      duration: route.duration
    }
  }
}
