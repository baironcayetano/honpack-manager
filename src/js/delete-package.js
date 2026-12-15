import { calculateDeliveryPrice, getLocalStorage, getParam, hasValidDeliverySettings, loadHeaderFooter, qs, setLocalStorage } from "./utils.mjs";

const packageId = parseInt(getParam("id"));
let packages = getLocalStorage("packages");
const clients = getLocalStorage("clients");

/** Validates operation */
const isValidOperation = () => {
  //valid
  if (isNaN(packageId)) return true;

  //invalid
  if (!hasValidDeliverySettings()) return false;
  return !isNaN(packageId) && Array.isArray(packages) && packages.length > packageId;
}

/** deletes the package */
const deletePackage = () => {
  if (!isValidOperation() || isNaN(packageId)) return;
  packages = packages.filter((_, i) => i !== packageId);
  setLocalStorage("packages", packages);
  alert("The package has been deleted successfully!")
  return window.location.href = "/packages/";
}

/** Gets package data */
const loadData = () => {
  const packageData = packages[packageId];
  packageData.client = clients[packageData.clientId];

  delete packageData.clientId;
  return packageData;
}

/** updates the UI */
const updateUI = () => {
  //when invalid param id or invalid delivery settings
  if (!isValidOperation()) {
    const descriptionEl = qs(".description");
    descriptionEl.textContent = `Invalid package ID. Enter a valid ID and click "Find" to look up the package you want to delete.`;
    return;
  }

  const packageData = loadData();
  if (!packageData) return;

  //remove form
  const formEl = qs("form");
  formEl.remove();

  //display details
  const detailsEl = qs("#package-details");
  detailsEl.classList.remove("hide");

  const packageNameEl = qs("#name", detailsEl);
  const clientNameEl = qs("#client-name", detailsEl);
  const deliveryPriceEl = qs("#delivery-price");
  const statusEl = qs("#status");
  const addressEl = qs("#address");

  packageNameEl.textContent = packageData.name;
  clientNameEl.textContent = packageData.client.name;
  deliveryPriceEl.textContent = calculateDeliveryPrice(packageData.distance);
  statusEl.textContent = packageData.status;
  addressEl.textContent = packageData.client.address;

  const deleteBtn = qs("#delete");
  deleteBtn.addEventListener("click", deletePackage);
}

/** Starts the page */
const start = async () => {
  loadHeaderFooter();
  updateUI();
}

start();
