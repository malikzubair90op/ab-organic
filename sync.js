const STORAGE_KEYS = {
  ACTIVE: "customerRecords",
  TAKEN: "takenCustomerRecords",
  MONTHLY: "monthlyReportRecords",
  LIFETIME: "lifetimeTotals",
  PRIVACY: "homePrivacyHidden",
  UNDO_STACK: "homeHistoryStack",
  REDO_STACK: "homeRedoStack"
};

function getLifetimeTotals() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.LIFETIME)) || {
    entries: 0,
    wheat: 0,
    amount: 0
  };
}

function saveLifetimeTotals(totals) {
  localStorage.setItem(STORAGE_KEYS.LIFETIME, JSON.stringify(totals));
}

function pushUndoSnapshot() {
  const undoStack = JSON.parse(localStorage.getItem(STORAGE_KEYS.UNDO_STACK)) || [];
  const snapshot = {
    active: JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [],
    taken: JSON.parse(localStorage.getItem(STORAGE_KEYS.TAKEN)) || [],
    monthly: JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [],
    lifetime: getLifetimeTotals()
  };
  undoStack.push(snapshot);
  if (undoStack.length > 30) undoStack.shift();
  localStorage.setItem(STORAGE_KEYS.UNDO_STACK, JSON.stringify(undoStack));
  localStorage.setItem(STORAGE_KEYS.REDO_STACK, JSON.stringify([]));
}

// 1. Save: customerRecords + monthlyReportRecords + lifetimeTotals میں جمع کریں
function addRecordEverywhere(record) {
  pushUndoSnapshot();

  const recordWithId = {
    ...record,
    id: record.id || ("rec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7))
  };

  const activeList = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [];
  activeList.push(recordWithId);
  localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(activeList));

  const monthlyList = JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [];
  monthlyList.push(recordWithId);
  localStorage.setItem(STORAGE_KEYS.MONTHLY, JSON.stringify(monthlyList));

  const lifetime = getLifetimeTotals();
  lifetime.entries += 1;
  lifetime.wheat += Number(recordWithId.weight) || 0;
  lifetime.amount += Number(recordWithId.totalAmount) || 0;
  saveLifetimeTotals(lifetime);

  return recordWithId;
}

// 2. Edit: customerRecords اور monthlyReportRecords اپ ڈیٹ کریں
/*function updateRecordEverywhere(recordId, updatedFields) {
  pushUndoSnapshot();

  const activeList = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [];
  const updatedActive = activeList.map(item =>
    item.id === recordId ? { ...item, ...updatedFields } : item
  );
  localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(updatedActive));

  const monthlyList = JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [];
  const updatedMonthly = monthlyList.map(item =>
    item.id === recordId ? { ...item, ...updatedFields } : item
  );
  localStorage.setItem(STORAGE_KEYS.MONTHLY, JSON.stringify(updatedMonthly));
}

// 3. Take: takenCustomerRecords میں ڈالیں، customerRecords سے نکالیں، monthlyReportRecords برقرار رکھیں
function takeRecordKeepMonthly(index) {
  pushUndoSnapshot();

  const activeList = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [];
  const takenList = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAKEN)) || [];
  const item = activeList[index];
  if (!item) return;

  const now = new Date();
  const takenItem = {
    ...item,
    takenDate: now.toLocaleDateString(),
    takenTime: now.toLocaleTimeString(),
    timestamp: item.timestamp || Date.now()
  };

  takenList.push(takenItem);
  localStorage.setItem(STORAGE_KEYS.TAKEN, JSON.stringify(takenList));

  activeList.splice(index, 1);
  localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(activeList));
}*/

function updateRecordEverywhere(recordId, updatedFields) {
  pushUndoSnapshot();

  const activeList = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [];
  const monthlyList = JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [];
  

  const existingRecord =
    activeList.find((item) => item.id === recordId) ||
    monthlyList.find((item) => item.id === recordId);


  
  if (!existingRecord) return;

  const oldWeight = Number(existingRecord.weight) || 0;
  const oldAmount = Number(existingRecord.totalAmount) || 0;

  const newName =
    updatedFields.name !== undefined
      ? String(updatedFields.name).trim() || existingRecord.name
      : existingRecord.name;

  const newWeight =
    updatedFields.weight !== undefined
      ? Number(updatedFields.weight) || 0
      : oldWeight;

  const attaTaken = Number(existingRecord.attaTaken) || 0;
  const rate = Number(existingRecord.rate) || 0;

  // اٹو کیلکولیشن: totalAtta اور totalAmount نئے weight کے حساب سے
  const newTotalAtta = newWeight - attaTaken;
  const newTotalAmount = newWeight * rate;

  // bagNo اور id کو محفوظ رکھتے ہوئے صرف ضروری فیلڈز اپ ڈیٹ کریں
  const nextRecordFields = {
    name: newName,
    weight: newWeight,
    totalAtta: newTotalAtta,
    totalAmount: newTotalAmount,
    bagNo: existingRecord.bagNo
  };

  localStorage.setItem(
    STORAGE_KEYS.ACTIVE,
    JSON.stringify(
      activeList.map((item) =>
        item.id === recordId ? { ...item, ...nextRecordFields } : item
      )
    )
  );

  localStorage.setItem(
    STORAGE_KEYS.MONTHLY,
    JSON.stringify(
      monthlyList.map((item) =>
        item.id === recordId ? { ...item, ...nextRecordFields } : item
      )
    )
  );


  // لائف ٹائم ٹوٹل میں صرف وزن اور رقم کا فرق پلس/مائنس کریں
  const weightDiff = newWeight - oldWeight;
  const amountDiff = newTotalAmount - oldAmount;

  const lifetime = getLifetimeTotals();
  lifetime.wheat = Math.max(0, (Number(lifetime.wheat) || 0) + weightDiff);
  lifetime.amount = Math.max(0, (Number(lifetime.amount) || 0) + amountDiff);
  saveLifetimeTotals(lifetime);
}


// 4. Delete: customerRecords اور monthlyReportRecords دونوں سے نکالیں (رپورٹ سے مائنس ہو جائے گا)
function deleteRecordEverywhere(index) {
  const activeList = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [];
  const target = activeList[index];
  if (!target) return;

  pushUndoSnapshot();

  activeList.splice(index, 1);
  localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(activeList));

  const monthlyList = JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [];
  const filteredMonthly = monthlyList.filter(item => item.id !== target.id);
  localStorage.setItem(STORAGE_KEYS.MONTHLY, JSON.stringify(filteredMonthly));

  const lifetime = getLifetimeTotals();
  lifetime.entries = Math.max(0, (Number(lifetime.entries) || 0) - 1);
  lifetime.wheat = Math.max(0, (Number(lifetime.wheat) || 0) - (Number(target.weight) || 0));
  lifetime.amount = Math.max(0, (Number(lifetime.amount) || 0) - (Number(target.totalAmount) || 0));
  saveLifetimeTotals(lifetime);
}


// Home Privacy (Eye button)
function isPrivacyHidden() {
  return localStorage.getItem(STORAGE_KEYS.PRIVACY) === "false";
}

function setPrivacyHidden(hidden) {
  localStorage.setItem(STORAGE_KEYS.PRIVACY, String(hidden));
}

// Home Undo (ایک قدم پیچھے) & Redo (ایک قدم آگے)
function resetOneStepBack() {
  const undoStack = JSON.parse(localStorage.getItem(STORAGE_KEYS.UNDO_STACK)) || [];
  if (undoStack.length === 0) return;

  const redoStack = JSON.parse(localStorage.getItem(STORAGE_KEYS.REDO_STACK)) || [];
  const currentState = {
    active: JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [],
    taken: JSON.parse(localStorage.getItem(STORAGE_KEYS.TAKEN)) || [],
    monthly: JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [],
    lifetime: getLifetimeTotals()
  };
  redoStack.push(currentState);

  const previousState = undoStack.pop();
  localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(previousState.active));
  localStorage.setItem(STORAGE_KEYS.TAKEN, JSON.stringify(previousState.taken));
  localStorage.setItem(STORAGE_KEYS.MONTHLY, JSON.stringify(previousState.monthly));
  saveLifetimeTotals(previousState.lifetime);

  localStorage.setItem(STORAGE_KEYS.UNDO_STACK, JSON.stringify(undoStack));
  localStorage.setItem(STORAGE_KEYS.REDO_STACK, JSON.stringify(redoStack));

  if (typeof renderHomeTotalsCard === "function") renderHomeTotalsCard();
  if (typeof renderCards === "function") renderCards();
  if (typeof renderTakenCards === "function") renderTakenCards();
  if (typeof renderMonthlyReport === "function") renderMonthlyReport();
}

function redoOneStepForward() {
  const redoStack = JSON.parse(localStorage.getItem(STORAGE_KEYS.REDO_STACK)) || [];
  if (redoStack.length === 0) return;

  const undoStack = JSON.parse(localStorage.getItem(STORAGE_KEYS.UNDO_STACK)) || [];
  const currentState = {
    active: JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE)) || [],
    taken: JSON.parse(localStorage.getItem(STORAGE_KEYS.TAKEN)) || [],
    monthly: JSON.parse(localStorage.getItem(STORAGE_KEYS.MONTHLY)) || [],
    lifetime: getLifetimeTotals()
  };
  undoStack.push(currentState);

  const nextState = redoStack.pop();
  localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(nextState.active));
  localStorage.setItem(STORAGE_KEYS.TAKEN, JSON.stringify(nextState.taken));
  localStorage.setItem(STORAGE_KEYS.MONTHLY, JSON.stringify(nextState.monthly));
  saveLifetimeTotals(nextState.lifetime);

  localStorage.setItem(STORAGE_KEYS.UNDO_STACK, JSON.stringify(undoStack));
  localStorage.setItem(STORAGE_KEYS.REDO_STACK, JSON.stringify(redoStack));

  if (typeof renderHomeTotalsCard === "function") renderHomeTotalsCard();
  if (typeof renderCards === "function") renderCards();
  if (typeof renderTakenCards === "function") renderTakenCards();
  if (typeof renderMonthlyReport === "function") renderMonthlyReport();
}

function calculateTodaySummary(records) {
  const sourceList = Array.isArray(records)
    ? records
    : JSON.parse(localStorage.getItem("customerRecords")) || [];

  return sourceList.reduce(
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
  const summary = calculateTodaySummary();
  localStorage.setItem("todayDetailsSummary", JSON.stringify(summary));

  const weightEl = document.getElementById("today-total-weight");
  const amountEl = document.getElementById("today-total-amount");
  const bagsEl = document.getElementById("today-total-bags");

  if (weightEl) weightEl.textContent = `${summary.totalWeight}Kg`;
  if (amountEl) amountEl.textContent = `${summary.totalAmount}Rs`;
  if (bagsEl) bagsEl.textContent = summary.totalBags;
}


function showMenuToast(message) {
  const toast = document.getElementById("menuToast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showMenuToast._timer);
  showMenuToast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}
