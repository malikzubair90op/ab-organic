
function removeExpiredTakenRecords(containerId = "taken-cards-container") {
  const TWENTY_DAYS_MS = 20 * 24 * 60 * 60 * 1000;
  const nowMs = Date.now();

  let takenRecords = [];

  try {
    const raw = localStorage.getItem("takenCustomerRecords");
    takenRecords = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(takenRecords)) {
      takenRecords = [];
    }
  } catch (err) {
    console.error("Taken Records Storage Error:", err);
    takenRecords = [];
  }

  const validRecords = takenRecords.filter((record) => {
    if (!record || typeof record !== "object") {
      return false;
    }

    const recTime = record.takenTimestamp || record.timestamp;

    // اگر ٹائم اسٹیمپ ہی نہیں ہے تو ریکارڈ محفوظ رکھو
    if (!recTime) {
      return true;
    }

    const timestamp = Number(recTime);

    // اگر ٹائم اسٹیمپ خراب/غلط عدد ہے تو بھی ریکارڈ محفوظ رکھو
    if (!Number.isFinite(timestamp)) {
      return true;
    }

    return (nowMs - timestamp) < TWENTY_DAYS_MS;
  });

  try {
    localStorage.setItem(
      "takenCustomerRecords",
      JSON.stringify(validRecords)
    );
  } catch (err) {
    console.error("Storage Update Error:", err);
  }

  const container = document.getElementById(containerId);

  if (container && validRecords.length === 0) {
    container.innerHTML = "";
  }

  return validRecords;
}

// HTML injection se bachne ke liye
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[char];
  });
}

function renderTakenCards() {
  // پہلے 20 دن سے پرانے ریکارڈز ہٹائے جائیں گے
  const finalRecords = removeExpiredTakenRecords();

  let takenHTML = "";

  for (const record of finalRecords) {
    const name = escapeHTML(record.name);
    const bagNo = escapeHTML(record.bagNo);
    const status = record.status === "Paid" ? "Paid" : "Unpaid";

    takenHTML += `
    <div class="display-card">
      <div class="top-card">
        <div class="display">
          <div class="user-left">
            <div class="circle">
              <img src="icon/row-per.png" alt="User">
            </div>
            <h3 class="user-name">${name}</h3>
          </div>
        </div>
        <div class="flex">
          <div class="top-right">${bagNo}</div>
          <div class="${status === 'Paid' ? 'paid' : 'unpaid'}">
            ${status}
          </div>
        </div>
      </div>

      <div class="grid">
        <div class="grid-box">
          <img src="icon/wazan.png" alt="" class="center-icon">
          <div class="stat-text">
            <span class="num">${escapeHTML(record.weight)}Kg</span>
            <h4>Total Wazan</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/lev.png" alt="" class="center-icon">
          <div class="stat-text">
            <span class="num">${escapeHTML(record.attaTaken)}Kg</span>
            <h4>Atta Takken</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/wazan.png" alt="" class="center-icon">
          <div class="stat-text">
            <span class="num">${escapeHTML(record.totalAtta)}Kg</span>
            <h4>Total Atta</h4>
          </div>
        </div>

        <div class="grid-box">
          <img src="icon/wheat.png" alt="" class="center-icon">
          <div class="stat-text">
            <span class="num">${escapeHTML(record.totalAmount)}Rs</span>
            <h4>Amount</h4>
          </div>
        </div>
      </div>

      <div class="bottom-bar" style="display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
        <div class="bottom-left">
          <img src="icon/calendar.svg" alt="Calendar">
          <span class="date">
            Created: ${escapeHTML(record.date)}
          </span>
          
        </div>

        <div class="bottom-right" style="color: #2d6a4f; font-weight: bold;">
          <span>
            Taken: ${escapeHTML(record.takenDate)}
           / ${escapeHTML(record.takenTime)}
          </span>
        </div>
      </div>
    </div>

    `;
  }

  const container = document.getElementById("taken-cards-container");

  if (container) {
    container.innerHTML = takenHTML;
  } else {
    console.error("Element #taken-cards-container not found!");
  }
}


renderTakenCards();
