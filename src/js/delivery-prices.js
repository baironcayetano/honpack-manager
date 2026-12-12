import { getLocalStorage, loadHeaderFooter, qs, setLocalStorage } from "./utils.mjs";

let settings = getLocalStorage("delivery-settings");
const callToActionEl = qs("#call-to-action");
const settingsEl = qs("#settings");
const configureBtn = qs("#new-configuration");
const updateConfigurationBtn = qs("#update-configuration");
const modal = qs("dialog");

//events
configureBtn.addEventListener("click", () => openModal("create"));
updateConfigurationBtn.addEventListener("click", () => openModal("update"));

const processSubmission = (e) => {
  e.preventDefault();
  const type = modal.dataset.action;
  if (!type) return;

  const formData = new FormData(e.target);
  const configuration = {
      system: formData.get("metricSystem"),
      pricePerUnit: parseFloat(formData.get("pricePerUnit")).toFixed(2)
  }
  setLocalStorage("delivery-settings", configuration)

  settings = configuration;

  modal.close();
  loadSettings(); //update DOM
}

/**
 *
 * @param {"create" | "update"} modalType
 */
const openModal = (modalType) => {
  if (modalType !== "create" && modalType !== "update") return;
  modal.dataset.action = modalType;
  modal.showModal();

  const form = qs("form", modal);

  if (settings && modalType === "update") {
    const system = qs("#metric-system");
    const pricePerUnit = qs("#price-per-unit");

    system.value = settings.system;
    pricePerUnit.value = settings.pricePerUnit;
  }

  const closeBtn = qs(".icon-button", modal);
  closeBtn.addEventListener("click", () => modal.close());

  form.addEventListener("submit", processSubmission);
}

const showCallToAction = () => {
  if (!callToActionEl) return;
  callToActionEl.classList.remove("hide");
}

const showSettings = () => {
  callToActionEl.classList.add("hide");
  const metricSystem = qs("#metric-system-span");
  const pricePerUnit = qs("#price-per-unit-span");
  if (!metricSystem || !pricePerUnit) return;
  metricSystem.textContent = settings.system === "metric" ? "Km" : "Mile";
  pricePerUnit.textContent = settings.pricePerUnit;
  settingsEl.classList.remove("hide");
}

const loadSettings = () => {
  if (!settings) {
    showCallToAction();
    return;
  } else {
    showSettings();
  }
}

const load = async () => {
  await loadHeaderFooter();
  loadSettings();
}

load();
