const totalSteps = 5;
let currentStep = 1;

const state = {
  billing: "monthly",
  plan: "arcade",
  addons: new Set(),
};

const nextBtn = document.getElementById("next-btn");
const backBtn = document.getElementById("back-btn");
const form = document.getElementById("multi-step-form");
const stepPanels = Array.from(document.querySelectorAll("[data-step-panel]"));
const stepButtons = Array.from(
  document.querySelectorAll("[data-step-indicator]"),
);
const planInputs = Array.from(document.querySelectorAll("[data-plan-input]"));
const addonInputs = Array.from(document.querySelectorAll("[data-addon-input]"));
const billingToggle = document.getElementById("billing-toggle");
const billingToggleButton = document.getElementById("billing-toggle-button");
const changePlanLink = document.querySelector("[data-action='change-plan']");
const summaryPlan = document.getElementById("summary-plan");
const summaryPlanPrice = document.getElementById("summary-plan-price");
const summaryAddons = document.getElementById("summary-addons");
const summaryTotal = document.getElementById("summary-total");

const planDetails = {
  arcade: { name: "Arcade", monthly: 9, yearly: 90 },
  advanced: { name: "Advanced", monthly: 12, yearly: 120 },
  pro: { name: "Pro", monthly: 15, yearly: 150 },
};

const addonDetails = {
  "online-service": { label: "Online service", monthly: 1, yearly: 10 },
  "larger-storage": { label: "Larger storage", monthly: 2, yearly: 20 },
  "custom-profile": { label: "Customizable profile", monthly: 2, yearly: 20 },
};

function initForm() {
  bindEvents();
  renderSummary();
  showStep(1);
}

function bindEvents() {
  nextBtn.addEventListener("click", handleNext);
  backBtn.addEventListener("click", handleBack);

  stepButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetStep = Number(button.dataset.step);
      if (targetStep < currentStep) {
        showStep(targetStep);
      }
    });
  });

  billingToggleButton.addEventListener("click", toggleBilling);

  planInputs.forEach((input) => {
    input.addEventListener("change", () => {
      state.plan = input.value;
      clearPlanError();
      renderSummary();
    });
  });

  addonInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) {
        state.addons.add(input.value);
      } else {
        state.addons.delete(input.value);
      }
      renderSummary();
    });
  });

  if (changePlanLink) {
    changePlanLink.addEventListener("click", (event) => {
      event.preventDefault();
      showStep(2);
    });
  }
}

function showStep(step) {
  currentStep = step;

  stepPanels.forEach((panel) => {
    const panelStep = Number(panel.dataset.stepPanel);
    panel.classList.toggle("hidden", panelStep !== currentStep);
  });

  stepButtons.forEach((button) => {
    const buttonStep = Number(button.dataset.step);
    const circle = button.firstElementChild;
    const isActive = buttonStep === currentStep;

    button.setAttribute("aria-current", isActive ? "step" : "false");
    circle?.classList.toggle("bg-skyLight", isActive);
    circle?.classList.toggle("text-marine", isActive);
    circle?.classList.toggle("border-skyLight", isActive);
    circle?.classList.toggle("border-slate-200", !isActive);
    circle?.classList.toggle("text-white", !isActive);
  });

  backBtn.classList.toggle("invisible", currentStep === 1 || currentStep === 5);
  backBtn.disabled = currentStep === 1 || currentStep === 5;
  nextBtn.classList.toggle("hidden", currentStep === 5);
  nextBtn.textContent = currentStep === 4 ? "Confirm" : "Next Step";
  form.dataset.currentStep = String(currentStep);
}

function handleNext() {
  if (currentStep === 1 && !validateStepOne()) {
    return;
  }

  if (currentStep === 2 && !validateStepTwo()) {
    return;
  }

  if (currentStep === 4) {
    showStep(5);
    return;
  }

  showStep(Math.min(currentStep + 1, totalSteps));
}

function handleBack() {
  if (currentStep > 1) {
    showStep(currentStep - 1);
  }
}

function validateStepOne() {
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");

  let isValid = true;

  [
    { input: nameInput, message: "Name is required." },
    { input: emailInput, message: "Email is required." },
    { input: phoneInput, message: "Phone number is required." },
  ].forEach(({ input, message }) => {
    if (!input.value.trim()) {
      showFieldError(input, message);
      isValid = false;
    } else {
      clearFieldError(input);
    }
  });

  if (emailInput.value.trim() && !isValidEmail(emailInput.value)) {
    showFieldError(emailInput, "Please enter a valid email address.");
    isValid = false;
  }

  return isValid;
}

function validateStepTwo() {
  const selectedPlan = document.querySelector("[data-plan-input]:checked");

  if (!selectedPlan) {
    showPlanError("Please select a plan before continuing.");
    return false;
  }

  clearPlanError();
  return true;
}

function showFieldError(input, message) {
  const group = input.closest("div");
  if (!group) return;

  let error = group.querySelector(".field-error");
  if (!error) {
    error = document.createElement("p");
    error.className = "field-error mt-2 text-sm text-red";
    group.appendChild(error);
  }

  error.textContent = message;
  input.classList.add("border-red", "focus:border-red");
}

function clearFieldError(input) {
  const group = input.closest("div");
  if (!group) return;

  const error = group.querySelector(".field-error");
  if (error) {
    error.remove();
  }

  input.classList.remove("border-red", "focus:border-red");
}

function showPlanError(message) {
  let error = document.getElementById("plan-selection-error");
  const target = document.querySelector("#step-panel-2 .grid");

  if (!error && target) {
    error = document.createElement("p");
    error.id = "plan-selection-error";
    error.className = "mb-3 text-sm text-red";
    target.parentNode.insertBefore(error, target);
  }

  if (error) {
    error.textContent = message;
  }
}

function clearPlanError() {
  const error = document.getElementById("plan-selection-error");
  if (error) {
    error.remove();
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function toggleBilling() {
  state.billing = state.billing === "monthly" ? "yearly" : "monthly";
  billingToggle.dataset.billing = state.billing;
  billingToggleButton.setAttribute(
    "aria-pressed",
    String(state.billing === "yearly"),
  );
  billingToggleButton.classList.toggle(
    "justify-end",
    state.billing === "yearly",
  );
  billingToggleButton.classList.toggle(
    "justify-start",
    state.billing === "monthly",
  );
  const knob = billingToggleButton.querySelector("span");
  knob?.classList.toggle("translate-x-0", state.billing === "yearly");
  renderSummary();
}

function renderSummary() {
  const plan = planDetails[state.plan];
  const priceValue = state.billing === "monthly" ? plan.monthly : plan.yearly;
  const priceSuffix = state.billing === "monthly" ? "/mo" : "/yr";
  const billingLabel = state.billing === "monthly" ? "Monthly" : "Yearly";

  summaryPlan.textContent = `${plan.name} (${billingLabel})`;
  summaryPlanPrice.textContent = `$${priceValue}${priceSuffix}`;

  if (state.addons.size === 0) {
    summaryAddons.innerHTML =
      '<p class="text-sm text-grayText">No add-ons selected</p>';
  } else {
    summaryAddons.innerHTML = "";
    state.addons.forEach((addonKey) => {
      const addon = addonDetails[addonKey];
      const row = document.createElement("div");
      row.className = "flex items-center justify-between";
      row.innerHTML = `<span>${addon.label}</span><span class="text-marine">+$${state.billing === "monthly" ? addon.monthly : addon.yearly}${priceSuffix}</span>`;
      summaryAddons.appendChild(row);
    });
  }

  const totalAddons = Array.from(state.addons).reduce((total, addonKey) => {
    const addon = addonDetails[addonKey];
    return total + (state.billing === "monthly" ? addon.monthly : addon.yearly);
  }, 0);

  summaryTotal.textContent = `$${priceValue + totalAddons}${priceSuffix}`;
}

document.addEventListener("DOMContentLoaded", initForm);
