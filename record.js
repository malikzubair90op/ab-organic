const customerName = document.getElementById("customer-name");
const wheatWeight = document.getElementById("weight-value");
const attaTaken = document.getElementById("atta-taken");
const ratePerKg = document.getElementById("rate-per-kg");
const totalAmount = document.getElementById("total-amount");
const totalAtta = document.getElementById("total-atta");
const saveButton = document.getElementById("save-button");
const bagBadge = document.getElementById("bag-badge");

const nameFieldset = customerName?.closest("fieldset");
const originalCustomerNamePlaceholder = customerName?.placeholder || "";

if (customerName) {
  customerName.addEventListener("input", () => {
    if (customerName.value.trim()) {
      customerName.classList.remove("input-error");
      customerName.placeholder = originalCustomerNamePlaceholder;
      nameFieldset?.classList.remove("has-error");
    }
  });
}

let AllRecord = JSON.parse(localStorage.getItem("customerRecords")) || [];

const now = new Date();
const currentDate = now.toLocaleDateString();

let lastSavedDate = localStorage.getItem("lastBagDate") || "";
let bagCounter = parseInt(localStorage.getItem("lastbagnumber"), 10) || 1;

if (lastSavedDate !== currentDate) {
  bagCounter = 1;
  localStorage.setItem("lastBagDate", currentDate);
  localStorage.setItem("lastbagnumber", bagCounter);
}

if (bagBadge) bagBadge.textContent = `Bag#${bagCounter}`;

function calculateAndShowTotal() {
  const weightnum = parseFloat(wheatWeight?.value) || 0;
  const attaTakennum = parseFloat(attaTaken?.value) || 0;
  const ratenum = parseFloat(ratePerKg?.value) || 0;

  if (totalAmount) totalAmount.value = weightnum * ratenum;
  if (totalAtta) totalAtta.value = weightnum - attaTakennum;
}

wheatWeight?.addEventListener("input", calculateAndShowTotal);
attaTaken?.addEventListener("input", calculateAndShowTotal);
ratePerKg?.addEventListener("input", calculateAndShowTotal);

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

function resetFormFields() {
  if (customerName) customerName.value = "";
  if (wheatWeight) wheatWeight.value = "";
  if (attaTaken) attaTaken.value = "";
  if (ratePerKg) ratePerKg.value = "";
  if (totalAmount) totalAmount.value = "";
  if (totalAtta) totalAtta.value = "";
}

saveButton?.addEventListener("click", function (event) {
  event.preventDefault();

  const nameValue = customerName?.value.trim() || "";

  if (!nameValue) {
    if (customerName) {
      customerName.classList.add("input-error");
      customerName.placeholder = "Required";
      nameFieldset?.classList.add("has-error");
      customerName.focus();
    }
    return;
  }

  if (customerName) {
    customerName.classList.remove("input-error");
    customerName.placeholder = originalCustomerNamePlaceholder;
  }
  nameFieldset?.classList.remove("has-error");

  const paymentValue =
    document.querySelector('input[name="peg-status"]:checked')?.value || "NotPaid";
  const weightnum = parseFloat(wheatWeight?.value) || 0;
  const attaTakennum = parseFloat(attaTaken?.value) || 0;
  const ratenum = parseFloat(ratePerKg?.value) || 0;

  const totalAmountValue = weightnum * ratenum;
  const totalAttanum = weightnum - attaTakennum;

  if (totalAmount) totalAmount.value = totalAmountValue;
  if (totalAtta) totalAtta.value = totalAttanum;

  const clickNow = new Date();
  const clickDate = clickNow.toLocaleDateString();
  const clickTime = clickNow.toLocaleTimeString();

  if (lastSavedDate !== clickDate) {
    bagCounter = 1;
    lastSavedDate = clickDate;
    localStorage.setItem("lastBagDate", clickDate);
  }

  const currentBagNo = `Bag#${bagCounter}`;

  const customerRecord = {
    id: "rec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
    name: nameValue,
    weight: weightnum,
    attaTaken: attaTakennum,
    rate: ratenum,
    totalAmount: totalAmountValue,
    totalAtta: totalAttanum,
    status: paymentValue,
    date: clickDate,
    time: clickTime,
    timestamp: clickNow.getTime(),
    bagNo: currentBagNo
  };

  

  if (typeof addRecordEverywhere === "function") {
    addRecordEverywhere(customerRecord);
  }

  bagCounter++;
  if (bagBadge) bagBadge.textContent = `Bag#${bagCounter}`;
  localStorage.setItem("lastbagnumber", bagCounter);
  localStorage.setItem("lastBagDate", clickDate);

  showMenuToast("Record save ho gaya");
  resetFormFields();
});
