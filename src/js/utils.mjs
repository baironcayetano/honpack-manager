import API from "./api.mjs";

// wrapper for querySelector...returns matching element
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}
// or a more concise version if you are into that sort of thing:
// export const qs = (selector, parent = document) => parent.querySelector(selector);

// retrieve data from localstorage
export const getLocalStorage = (key) => {
  return JSON.parse(localStorage.getItem(key));
}

// save data to local storage
export const setLocalStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
}
// set a listener for both touchend and click
export const setClick = (selector, callback) => {
  qs(selector).addEventListener("touchend", (event) => {
    event.preventDefault();
    callback();
  });
  qs(selector).addEventListener("click", callback);
}

// getParam function
export const getParam = (param) => {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const product = urlParams.get(param);
  return product
}

const  setupHeader = () => {
  const menuBtns = document.querySelectorAll('[data-menu-action]');
  const asideEl = document.querySelector("aside");

  if (!menuBtns) return;

  menuBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.menuAction === "close-menu") {
          btn.classList.add("hide");
          document.querySelector('[data-menu-action="open-menu"]').classList.remove("hide");
          asideEl.classList.add("hide");
      } else {
          btn.classList.add("hide");
          document.querySelector('[data-menu-action="close-menu"]').classList.remove("hide");
          asideEl.classList.remove("hide");
      }
     })
  })
}

const loadCopyRight = () => {
  const currentYear = new Date().getFullYear();
  const yearElements = document.querySelectorAll(".current-year");
  yearElements.forEach(yearEl => yearEl.textContent = currentYear);
}

//render with template
export const renderListWithTemplate = (template, parentElement, list, position = "afterbegin", clear = false) => {
  const htmlStrings = list.map(template);
  if(clear){
      parentElement.innerHTML = "";
   }
   parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
}

/** Renders a component using a template*/
export const renderWithTemplate = (template, parentElement, data, callback) => {
  parentElement.innerHTML = template;
  if(callback){
      callback(data);
  }
}

/** Loads a template from a url
 * @returns {string | null} `string`, and returns `null` when there is an error or status != 200
*/
export const loadTemplate = async (path) => {
    try {
      const res = await fetch(path);

      if(!res.ok){
          return null;
      }
      const template = await res.text();
      return template;

    } catch (error) {
      console.error(error);
        return null;
    }
}

/** Loads header and footer elements dinamically */
export const loadHeaderFooter = async () => {
    const headerTemplate = await loadTemplate("../partials/header.html");
    const footerTemplate = await loadTemplate("../partials/footer.html");
    const menuTemplate = await loadTemplate("../partials/menu.html");

    if(headerTemplate !== null){
      const headerElement = document.querySelector("header");
      renderWithTemplate(headerTemplate, headerElement);
    }

    if (menuTemplate !== null) {
      const asideEl = document.querySelector("aside");
      renderWithTemplate(menuTemplate, asideEl);
    }

    if(footerTemplate !== null){
      const footerElement = document.querySelector("footer");
      const smFooterEl = document.querySelector("#content-footer");
      renderWithTemplate(footerTemplate, footerElement);
      renderWithTemplate(footerTemplate, smFooterEl);
    }

  setupHeader();
  loadCopyRight();
}

/** validates setrings for delivery prices */
export const hasValidDeliverySettings = () => {
  const deliverySettings = getLocalStorage("delivery-settings");
  //settings does not exist
  if (!deliverySettings) return false;

  //invalid settings
  if (!deliverySettings.system || !deliverySettings.pricePerUnit) return false;
  if (deliverySettings.system !== "metric" && deliverySettings.system !== "imperial") return false;

  const pricePerUnit = parseFloat(deliverySettings.pricePerUnit);
  if (isNaN(pricePerUnit) || pricePerUnit <= 0) return false;

  return true;
}


export const calculateDeliveryPrice = (distance) => {
  if (!hasValidDeliverySettings()) return;
  const { system, pricePerUnit } = getLocalStorage("delivery-settings");
  const convertedPrice = parseFloat(pricePerUnit);

  const convertedDistance = system === "metric"
    ? API.convertToKilometers({ distance }).kilometers
    : API.convertToMiles({ distance }).miles;

  return parseFloat(convertedPrice * convertedDistance).toFixed(2);
}
