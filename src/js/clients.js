import { getLocalStorage, loadHeaderFooter, qs, renderListWithTemplate, renderWithTemplate, setLocalStorage } from "./utils.mjs";

const clientTemplate = ({ name, id }) => `<li>
  <li class="option-link" data-id="${id}">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24px" width="24px" fill="currentColor"><path d="M9.18,10.83Q8,9.65 8,8T9.18,5.18T12,4t2.83,1.18T16,8t-1.17,2.82T12,12T9.18,10.83ZM4,20V17.2q0-0.85 0.44-1.56q0.44-0.71 1.16-1.09q1.55-0.78 3.15-1.16T12,13t3.25,0.39t3.15,1.16q0.72,0.38 1.16,1.09T20,17.2V20H4Zm2-2H18V17.2q0-0.27-0.14-0.5q-0.14-0.22-0.36-0.35q-1.35-0.68-2.72-1.01T12,15T9.23,15.34T6.5,16.35Q6.28,16.48 6.14,16.7Q6,16.93 6,17.2V18Zm7.41-8.59Q14,8.82 14,8T13.41,6.59T12,6T10.59,6.59Q10,7.18 10,8t0.59,1.41T12,10t1.41-0.59ZM12,8Zm0,10Z"/></svg>
      ${name}
  </li>
  `;

const emtpyTemplate = `<p>There are not clients</p>`

let clients = getLocalStorage("clients");
const clientListEl = qs(".option-list");
const addClientBtn = qs("#add-client");
const modal = qs("#dialog");
const optionsModal = qs("#dialog-options");
const form = qs("form", modal);

const processSubmission = (e) => {
  e.preventDefault();
  const action = modal.dataset.action;
  if (!action) return;

  const formData = new FormData(form);
  const client = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address")
  }

  if (!client || !client.name || !client.phone || !client.address) return;
  if (!Array.isArray(clients)) clients = [];

  if (action === "update") {
    //with this statement we avoid invalid actions
    //when the client list is empty
    if (clients.length < 1) return;
    const id = parseInt(modal.dataset.id);
    //stop invalid updates when the clientId has been alterated
    if (isNaN(id) || id > clients.length) return;
    //update
    clients[id] = client;
  } else{ clients.push(client) };

  setLocalStorage("clients", clients);

  modal.close();
  loadClients();
}

/**
 * @param {"edit" | "delete"} action
 */
const processAction = (action) => {
  const clientId = optionsModal.dataset.id;
  if (!clientId) return;
  if (action !== "edit" && action !== "delete") return;
  optionsModal.close();

  if (action === "edit") openModal("update", clientId);
  else deleteClient(clientId);
}


//events
addClientBtn.addEventListener("click", () => openModal("create"))
clientListEl.addEventListener("click", (e) => { openOptionModal(e.target.dataset.id) });

//close and selection events for the options modal
const opModalCloseBtn = qs(".icon-button", optionsModal);
opModalCloseBtn.addEventListener("click", () => optionsModal.close());

const options = qs(".options", optionsModal);
options.addEventListener("click", (e) => processAction(e.target.dataset.action));

//close and submission events for edit/create modal
const closeBtn = qs(".icon-button", modal);
closeBtn.addEventListener("click", () => modal.close());
form.addEventListener("submit", processSubmission);

const deleteClient = (clientId) => {
  const id = parseInt(clientId);

  if (clients.length < id) {
    console.error("invalid id");
  }

  clients = clients.filter(client => client.id !== id);
  const updatedClients = clients.map(client => {
    delete client.id
    return client;
  });
  setLocalStorage("clients", updatedClients);
  loadClients(); //update DOM
}

const openOptionModal = (clientId) => {
  if (!clientId) return;
  optionsModal.dataset.id = clientId;
  optionsModal.showModal();
}

/**
 *
 * @param {"create" | "update"} modalType
 */
const openModal = (modalType, clientId) => {
  if (modalType !== "create" && modalType !== "update") return;
  modal.dataset.action = modalType;
  modal.showModal();

  const nameField = qs("#client-name");
  const phoneNumberFiled = qs("#client-phone-number");
  const addressField = qs("#client-address");

  if (clientId && modalType === "update") {
    const id = parseInt(clientId);
    if (isNaN(id) || id > clients.length) return;

    const client = clients[id];

    if (!nameField || !phoneNumberFiled || !addressField) return;

    modal.dataset.id = id;
    nameField.value = client.name;
    phoneNumberFiled.value = client.phone;
    addressField.value = client.address;
  }
  else {

    //clean used dataset id
    if(modal.hasAttribute("id")) modal.removeAttribute("id");

    //clean form fields
    nameField.value = "";
    phoneNumberFiled.value = "";
    addressField.value = "";
  }

  const title = qs("h4", modal);
  title.textContent = (modalType === "create") ? "New Client" : "Edit Client";
}

const loadEmtpyTemplate = () => {
  renderWithTemplate(emtpyTemplate, clientListEl);
}

const loadClients = () => {
  if (!clientListEl) return;
  if (!clients || !Array.isArray(clients) || clients.length === 0) {
    qs(".description").textContent = `Tip: Add a client using the "new client" button`;
    loadEmtpyTemplate();
    return;
  }

  const clientList = clients.map((client, i) => {
    client.id = i
    return client;
  });

  qs(".description").textContent = `Tip: Click on a client to display the edit menu`;
  renderListWithTemplate(clientTemplate, clientListEl, clientList,"afterbegin",true);
}

const load = async () => {
  await loadHeaderFooter();
  loadClients();
}

load();
