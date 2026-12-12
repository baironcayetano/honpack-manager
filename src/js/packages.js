import { getLocalStorage, loadHeaderFooter, qs, renderListWithTemplate, renderWithTemplate } from "./utils.mjs"

const packageTemplate = ({name, clientId, status }, id) => `<li>
  <li class="package-view" data-id="${id}" data-client-id="${clientId}">
      <div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24px" width="24px" fill="currentColor"><path d="M9.18,10.83Q8,9.65 8,8T9.18,5.18T12,4t2.83,1.18T16,8t-1.17,2.82T12,12T9.18,10.83ZM4,20V17.2q0-0.85 0.44-1.56q0.44-0.71 1.16-1.09q1.55-0.78 3.15-1.16T12,13t3.25,0.39t3.15,1.16q0.72,0.38 1.16,1.09T20,17.2V20H4Zm2-2H18V17.2q0-0.27-0.14-0.5q-0.14-0.22-0.36-0.35q-1.35-0.68-2.72-1.01T12,15T9.23,15.34T6.5,16.35Q6.28,16.48 6.14,16.7Q6,16.93 6,17.2V18Zm7.41-8.59Q14,8.82 14,8T13.41,6.59T12,6T10.59,6.59Q10,7.18 10,8t0.59,1.41T12,10t1.41-0.59ZM12,8Zm0,10Z"/></svg>
      ${name}
      </div>
      <div class="package-status">
          <span class="status" data-status="${status}">${status}</span>
      </div>
  </li>
  `;

const emptyTemplate = `<p>There are not packages</p>`;

const packages = getLocalStorage("packages");
const packagesListEl = qs(".option-list");
const optionsModal = qs("#dialog-options");

//close and selection events for the options modal
const opModalCloseBtn = qs(".icon-button", optionsModal);
opModalCloseBtn.addEventListener("click", () => optionsModal.close());

const options = qs(".options", optionsModal);

//events
options.addEventListener("click", (e) => processAction(e.target.dataset.action));
packagesListEl.addEventListener("click", (e) => { openOptionModal(e.target.dataset.id) });

const openOptionModal = (packageId) => {
  if (!packageId) return;
  optionsModal.dataset.id = packageId;
  optionsModal.showModal();
}

/**
 * @param {"edit" | "delete"} action
 */
const processAction = (action) => {
  const packageId = optionsModal.dataset.id;
  if (!packageId) return;
  if (action !== "edit" && action !== "delete") return;
  optionsModal.close();

  if (action === "edit") {
    window.location.href = `/update-package/?id=${packageId}`;
  } else {
    window.location.href = `/delete-package/?id=${packageId}`;
  }
}

const loadEmptyTemplate = () => {
  renderWithTemplate(emptyTemplate, packagesListEl);
}

const loadPackages = () => {
  if (!packagesListEl) return;
  if (!packages || !Array.isArray(packages) || packages.length === 0) {
    qs(".description").textContent = `Tip: Add a new package using the "new package button"`;
    loadEmptyTemplate();
    return;
  }

  const packageList = packages.map((pack, i) => {
    pack.id = i;
    return pack;
  });

  qs(".description").textContent = `Tip: Click on a package to display the edit menu`

  renderListWithTemplate(packageTemplate, packagesListEl, packageList, "afterbegin", true);
}

const load = async () => {
  await loadHeaderFooter();
  loadPackages();
}

load();
