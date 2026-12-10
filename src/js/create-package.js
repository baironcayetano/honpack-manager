import API from "./api.mjs";
import { getLocalStorage, loadHeaderFooter } from "./utils.mjs";

const clients = getLocalStorage("clients");
const fakeClient = {
  name: "pau",
  phone: "11111",
  address:"Tegucigalpa, Honduras"
}

const warehouse = {
  name: "wareHouse",
  phone: "11111",
  address: "San Pedro Sula, Honduras"
}

const client = (Array.isArray(clients) && clients.length > 0) ? clients[0] : fakeClient;

const load = async () => {
  await loadHeaderFooter();
  console.log(client.address);
  const distance = await API.getDistance(warehouse.address, fakeClient.address);
  console.log(distance);
}

load();
