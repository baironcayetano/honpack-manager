import API from "./api.mjs";
import { getLocalStorage, loadHeaderFooter, qs, renderListWithTemplate, setLocalStorage } from "./utils.mjs";

const distanceEl = qs("#distance");
const deliveryPriceEl = qs("#delivery-price");
const clientsEl = qs("#client");
const warehouseEl = qs("#warehouse-address");
const clientAddressEl = qs("#client-address");
const form = qs("form");

const origin = "San Pedro Sula, Honduras";
const clients = getLocalStorage("clients");
const clientList = clients.map((client, i) => {
  client.id = i;
  return client;
})

const clientOptTemplate = ({ name, id }) => `<option value="${id}"> ${name} </option>`;

const loadClients = () => {
  if (!Array.isArray(clientList) || clientList.length === 0) return;
  renderListWithTemplate(clientOptTemplate, clientsEl, clientList);
  clientsEl.addEventListener("change", async() => await loadDeliveryDetails());
}

const loadDeliveryDetails = async () => {
  warehouseEl.textContent = origin;
  const deliverySettings = getLocalStorage("delivery-settings");
  if (!deliverySettings) {
    alert("Go to the delivery page to configure the metric system and delivery prices");
    return;
  }

  const clientId = parseInt(clientsEl.value);
  const client = clients[clientId];

  if (!client || !client.address) {
    clientAddressEl.textContent = "Select a client";
    distanceEl.textContent = "Select a client";
    deliveryPriceEl.textContent = "Select a client";
    return;
  }

  try {
    clientAddressEl.textContent = client.address;

    //distance
    let distance = await API.getDistance(origin, client.address);
    distanceEl.dataset.distance = distance.distance;
    if (deliverySettings.system !== "metric") distance = API.convertToMiles(distance);
    else distance = API.convertToKilometers(distance);
    distanceEl.textContent = distance.kilometers ? `${distance.kilometers} Kms` : `${distance.miles} Miles`;

    //delivery price
    const deliveryPrice = parseFloat(parseFloat(deliverySettings.pricePerUnit) * (distance.kilometers ? distance.kilometers : distance.miles)).toFixed(2)
    deliveryPriceEl.textContent = `USD $${deliveryPrice}`;
    deliveryPriceEl.dataset.price = deliveryPrice;
  } catch (error) {
    console.error(error);
    distanceEl.textContent = "Error loading distance";
    deliveryPriceEl.textContent = "Error loading price";
  }
}

const processForm = (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const clientId = parseInt(formData.get("client"));
  const name = formData.get("name");

  const distance = parseFloat(distanceEl.dataset.distance);
  const deliveryPrice = parseFloat(deliveryPriceEl.dataset.price);

  const pack = {
    clientId,
    name,
    distance,
    deliveryPrice,
    status: "CREATED"
  }

  const packages = getLocalStorage("packages") || [];
  packages.push(pack);

  setLocalStorage("packages", packages);
  window.location.href = "/packages/";
}

const load = async () => {
  await loadHeaderFooter();
  loadClients();
  await loadDeliveryDetails();
  form.addEventListener("submit", processForm)
}

load();
