let AllRecord = JSON.parse(localStorage.getItem("customerRecords")) || [];
let TakenRecord = JSON.parse(localStorage.getItem("takenCustomerRecords")) || [];

function filterRecordByName(record, input) {
  const text = input?.toString().trim().toLowerCase() || "";
  const list = Array.isArray(record) ? record : [];

  if (!text) return list;

  return list.filter((item) => {
    const name = item?.name ?? "";
    const weight = item?.weight ?? "";
    const bagNo = item?.bagNo ?? item?.bagno ?? "";

    const fields = [name, weight, bagNo];

    return fields.some((field) =>
      field.toString().toLowerCase().includes(text)
    );
  });
}

function isSameCalendarDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function calculateTodaySummary(records) {
  const sourceList = Array.isArray(records)
    ? records
    : JSON.parse(localStorage.getItem("customerRecords")) || [];

  const today = new Date();
  const todayStr = today.toLocaleDateString();

  const todayRecords = sourceList.filter((record) => {
    if (record?.timestamp) {
      return isSameCalendarDay(new Date(record.timestamp), today);
    }
    return record?.date === todayStr;
  });

  return todayRecords.reduce(
    (acc, record) => {
      acc.totalWeight += Number(record?.weight) || 0;
      acc.totalAmount += Number(record?.totalAmount) || 0;
      acc.totalCards += 1;
      acc.totalBags += 1;
      return acc;
    },
    {
      totalWeight: 0,
      totalAmount: 0,
      totalCards: 0,
      totalBags: 0
    }
  );
}

function updateAndRenderTodayDetails() {
  const summary = calculateTodaySummary(AllRecord);
  localStorage.setItem("todayDetailsSummary", JSON.stringify(summary));

  const weightEl = document.getElementById("wazan");
  const amountEl = document.getElementById("pay");
  const bagsEl = document.getElementById("entry");

  if (weightEl) weightEl.innerHTML = `${summary.totalWeight} <span>Kg</span>`;
  if (amountEl) amountEl.innerHTML = `${summary.totalAmount} <span>Rs</span>`;
  if (bagsEl) bagsEl.textContent = `${summary.totalBags}`;
}


function renderCards(list = AllRecord) {
  const container = document.getElementById("cards-container");
  if (!container) return;

  if (!Array.isArray(list) || list.length === 0) {
    const searchInput = document.getElementById("search-filter");
    const currentQuery = searchInput ? searchInput.value.trim() : "";

    container.innerHTML = `
      <div class="empty-search-state" style="
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        min-height: 260px;
        padding: 30px 20px;
        margin: 15px auto;
        width: 100%;
        gap: 12px;
      ">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#888888" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <div style="
          font-size: clamp(1.3rem, 3.5vw, 2rem);
          font-weight: 600;
          line-height: 1.4;
          color: #888888;
        ">
          ${currentQuery ? `"${currentQuery}" ` : ""}The Result Not Found
        </div>
      </div>
    `;
    return;
  }

  let cardsHTML = "";

  for (const [index, record] of list.entries()) {
    cardsHTML += `
<div class="display-card">
      <div class="top-card">
        <div class="display">
          <div class="user-left">
            <div class="circle">
              <img src="icon/row-per.png" alt="User">
            </div>
            <h3 class="user-name">${record.name}</h3>
          </div>
        </div>
        <div class="flex">
          <div class="top-right">
            ${record.bagNo}
          </div>
          <div class="${record.status === 'Paid' ? 'paid' : 'unpaid'}">${record.status}</div>
        </div>
      </div>

      <div class="grid">
        <div class="grid-box">
          <img src="icon/wazan.png" alt="" class="center-icon" />
          <div class="stat-text">
            <span class="num">${record.weight}Kg</span>
            <h4>Total Wazan</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/lev.png" alt="" class="center-icon" />
          <div class="stat-text">
            <span class="num">${record.attaTaken}Kg</span>
            <h4>Atta Takken</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/wazan.png" alt="" class="center-icon" />
          <div class="stat-text">
            <span class="num">${record.totalAtta}Kg</span>
            <h4>Total Atta</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/wheat.png" alt="" class="center-icon" />
          <div class="stat-text">
            <span class="num">${record.totalAmount}Rs</span>
            <h4>Amount</h4>
          </div>
        </div>
      </div>

      <div class="bottom-bar">
        <div class="bottom-left">
          <img src="icon/calendar.svg" alt="Calendar" />
          <span class="date">${record.date}</span>
          <span class="time">${record.time}</span>
        </div>

        <div class="card-actions">
          <button class="action-btn take-btn" data-action="take" data-id="${record.id}" title="Move/Take">
            <img src="icon/wazan.png" alt="Take">
          </button>
          <button class="action-btn edit-btn" data-action="edit" data-id="${record.id}" title="Edit">
            <img src="icon/edit.svg" alt="Edit">
          </button>
          <button class="action-btn delete-btn" data-action="delete" data-id="${record.id}" title="Delete">
            <img src="icon/delet.svg" alt="Delete">
          </button>
        </div>
      </div>
    </div>

    `;
  }

  container.innerHTML = cardsHTML;
}

function refreshDashboard(recordsList = AllRecord) {
  renderCards(recordsList);
  updateAndRenderTodayDetails();
}

const search = document.getElementById("search-filter");

function handleSearch() {
  const query = search ? search.value.trim() : "";
  if (!query) {
    renderCards(AllRecord);
    return;
  }
  const filters = filterRecordByName(AllRecord, query);
  renderCards(filters);
}

search?.addEventListener("input", handleSearch);
search?.addEventListener("search", handleSearch);

document.getElementById("cards-container")?.addEventListener("click", function(event) {

  // 1. ٹیک بٹن (Take Button) کا لاجک — منتھلی رپورٹ برقرار رہے گی
  const takeBtn = event.target.closest(".take-btn");
  if (takeBtn) {
    if (!takeBtn.classList.contains("confirm-mode")) {
      takeBtn.classList.add("confirm-mode");
      takeBtn.innerHTML = "Take?";

      setTimeout(() => {
        if (takeBtn.classList.contains("confirm-mode")) {
          takeBtn.classList.remove("confirm-mode");
          takeBtn.innerHTML = '<img src="icon/wazan.png" alt="Take">';
        }
      }, 3000);
      return;
    }

    const id = takeBtn.getAttribute("data-id");
    const recordIndex = AllRecord.findIndex((item) => String(item.id) === String(id));
    if (recordIndex === -1) return;

    if (typeof takeRecordKeepMonthly === "function") {
      takeRecordKeepMonthly(recordIndex);
    } else {
      const now = new Date();
      const takenItem = {
        ...AllRecord[recordIndex],
        takenDate: now.toLocaleDateString(),
        takenTime: now.toLocaleTimeString(),
        timestamp: AllRecord[recordIndex]?.timestamp || Date.now()
      };
      TakenRecord.push(takenItem);
      localStorage.setItem("takenCustomerRecords", JSON.stringify(TakenRecord));
      AllRecord.splice(recordIndex, 1);
      localStorage.setItem("customerRecords", JSON.stringify(AllRecord));
    }

    AllRecord = JSON.parse(localStorage.getItem("customerRecords")) || [];
    TakenRecord = JSON.parse(localStorage.getItem("takenCustomerRecords")) || [];
    handleSearch();
    updateAndRenderTodayDetails();
    return;
  }

  // 2. ڈیلیٹ بٹن کا لاجک — منتھلی رپورٹ سے بھی مائنس ہو جائے گا
  const deleteBtn = event.target.closest(".delete-btn");
  if (deleteBtn) {
    if (!deleteBtn.classList.contains("confirm-mode")) {
      deleteBtn.classList.add("confirm-mode");
      deleteBtn.innerHTML = "Delete";

      setTimeout(() => {
        if (deleteBtn.classList.contains("confirm-mode")) {
          deleteBtn.classList.remove("confirm-mode");
          deleteBtn.innerHTML = '<img src="icon/delet.svg" alt="Delete">';
        }
      }, 3000);
      return;
    }

    const id = deleteBtn.getAttribute("data-id");
    const recordIndex = AllRecord.findIndex((item) => String(item.id) === String(id));
    if (recordIndex === -1) return;

    if (typeof deleteRecordEverywhere === "function") {
      deleteRecordEverywhere(recordIndex);
    } else {
      AllRecord.splice(recordIndex, 1);
      localStorage.setItem("customerRecords", JSON.stringify(AllRecord));
    }

    AllRecord = JSON.parse(localStorage.getItem("customerRecords")) || [];
    handleSearch();
    updateAndRenderTodayDetails();
    return;
  }

  // 3. ایڈٹ بٹن کا لاجک
  const editBtn = event.target.closest(".edit-btn");
  if (editBtn) {
    if (!editBtn.classList.contains("confirm-mode")) {
      editBtn.classList.add("confirm-mode");
      editBtn.innerHTML = "Edit";

      setTimeout(() => {
        if (editBtn.classList.contains("confirm-mode")) {
          editBtn.classList.remove("confirm-mode");
          editBtn.innerHTML = '<img src="icon/edit.svg" alt="Edit">';
        }
      }, 3000);
      return;
    }

    const id = editBtn.getAttribute("data-id");
    const recordIndex = AllRecord.findIndex((item) => String(item.id) === String(id));
    if (recordIndex === -1) return;

    openEditModal(recordIndex);

    editBtn.classList.remove("confirm-mode");
    editBtn.innerHTML = '<img src="icon/edit.svg" alt="Edit">';
  }
});

function openEditModal(recordIndex) {
  const record = AllRecord[recordIndex];
  if (!record) return;

  const existingModal = document.getElementById("edit-modal-overlay");
  if (existingModal) existingModal.remove();

  const modalOverlay = document.createElement("div");
  modalOverlay.id = "edit-modal-overlay";

  modalOverlay.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px); display: flex; flex-direction: column;
    justify-content: center; align-items: center; z-index: 9999; padding: 15px;
  `;

  modalOverlay.innerHTML = `
    <div class="display-card edit-popup-card" style="width: 100%; max-width: 400px; margin: 0; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
      <div class="top-card">
        <div class="display">
          <div class="user-left">
            <div class="circle">
              <img src="icon/row-per.png" alt="User">
            </div>
            <input type="text" id="edit-name" value="${record.name}" class="edit-input-name">
          </div>
        </div>
        <div class="flex">
          <div class="top-right">${record.bagNo}</div>
          <select id="edit-status" class="edit-select-status">
            <option value="Paid" ${record.status === 'Paid' ? 'selected' : ''}>Paid</option>
            <option value="NotPaid" ${record.status !== 'Paid' ? 'selected' : ''}>Not Paid</option>
          </select>
        </div>
      </div>

      <div class="grid">
        <div class="grid-box">
          <img src="icon/wazan.png" alt="" class="center-icon" />
          <div class="stat-text">
            <input type="number" id="edit-weight" value="${record.weight}" class="edit-stat-input">
            <h4>Total Wazan</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/lev.png" alt="" class="center-icon" />
          <div class="stat-text">
            <input type="number" id="edit-atta-taken" value="${record.attaTaken}" class="edit-stat-input">
            <h4>Atta Takken</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/wazan.png" alt="" class="center-icon" />
          <div class="stat-text">
            <input type="number" id="edit-total-atta" value="${record.totalAtta}" class="edit-stat-input">
            <h4>Total Atta</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/wheat.png" alt="" class="center-icon" />
          <div class="stat-text">
            <input type="number" id="edit-amount" value="${record.totalAmount}" class="edit-stat-input">
            <h4>Amount</h4>
          </div>
        </div>
      </div>
    </div>


    <div style="display: flex; gap: 15px; margin-top: 15px; width: 100%; max-width: 400px; justify-content: flex-end;">
      <button id="cancel-edit-btn" style="padding: 10px 25px; border: none; border-radius: 8px; background: #e63946; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
        Cancel
      </button>
      <button id="save-edit-btn" style="padding: 10px 25px; border: none; border-radius: 8px; background: #2d6a4f; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
        Save
      </button>
    </div>
  `;

  document.body.appendChild(modalOverlay);

  const weightInput = document.getElementById("edit-weight");
  const attaTakenInput = document.getElementById("edit-atta-taken");
  const totalAttaInput = document.getElementById("edit-total-atta");
  const amountInput = document.getElementById("edit-amount");

  function updateCalculations() {
    const w = parseFloat(weightInput.value) || 0;
    const taken = parseFloat(attaTakenInput.value) || 0;
    totalAttaInput.value = w - taken;

    if (record.rate) {
      amountInput.value = w * record.rate;
    }
  }

  weightInput.addEventListener("input", updateCalculations);
  attaTakenInput.addEventListener("input", updateCalculations);

  document.getElementById("cancel-edit-btn").addEventListener("click", function() {
    modalOverlay.remove();
  });

  document.getElementById("save-edit-btn").addEventListener("click", function() {
    const editedData = {
      name: document.getElementById("edit-name").value,
      status: document.getElementById("edit-status").value,
      weight: parseFloat(weightInput.value) || 0,
      attaTaken: parseFloat(attaTakenInput.value) || 0,
      totalAtta: parseFloat(totalAttaInput.value) || 0,
      totalAmount: parseFloat(amountInput.value) || 0
    };

    if (typeof updateRecordEverywhere === "function" && record.id) {
      updateRecordEverywhere(record.id, editedData);
    } else {
      AllRecord[recordIndex] = { ...record, ...editedData };
      localStorage.setItem("customerRecords", JSON.stringify(AllRecord));
    }

    AllRecord = JSON.parse(localStorage.getItem("customerRecords")) || [];
    modalOverlay.remove();
    handleSearch();
    updateAndRenderTodayDetails();
  });
}


refreshDashboard(AllRecord);
