// --- Mock Data (matches BIT Campus & Business Case deck) ---
const MENU_ITEMS = [
  {
    id: 1,
    name: "Rajma Chawal Bowl",
    vendor: "Udupi Kitchen · Batch Partner",
    price: 110,
    veg: true,
    prepTag: "15-min batch"
  },
  {
    id: 2,
    name: "Mini Masala Dosa + Filter Coffee",
    vendor: "MTR Express · Gate Zone",
    price: 95,
    veg: true,
    prepTag: "12-min batch"
  },
  {
    id: 3,
    name: "Paneer Tikka Kathi Roll",
    vendor: "Roll Theory",
    price: 125,
    veg: true,
    prepTag: "10-min batch"
  },
  {
    id: 4,
    name: "Chicken Biryani (Regular Box)",
    vendor: "Meghana Batch Hub",
    price: 165,
    veg: false,
    prepTag: "18-min batch"
  },
  {
    id: 5,
    name: "Curd Rice + Pickle + Papad",
    vendor: "Udupi Kitchen · Batch Partner",
    price: 85,
    veg: true,
    prepTag: "8-min batch"
  },
  {
    id: 6,
    name: "Egg Fried Rice Bowl",
    vendor: "Wok & Bell",
    price: 120,
    veg: false,
    prepTag: "14-min batch"
  }
];

const SCHEDULE = [
  { time: "09:00 – 10:30", title: "Finite Element Analysis (BME701)", isBreak: false },
  { time: "10:30 – 10:45", title: "Short Break · Bell Menu Opens", isBreak: true },
  { time: "10:45 – 12:45", title: "CAD/CAM Lab · Block B", isBreak: false },
  { time: "12:45 – 13:15", title: "Lunch Break · Drop at Shelf B", isBreak: true },
  { time: "13:15 – 15:30", title: "Control Engineering", isBreak: false },
  { time: "15:30 – 15:50", title: "Evening Break · Drop Option #2", isBreak: true }
];

const DINEOUT_SPOTS = [
  {
    name: "Third Wave Coffee · VV Puram",
    distance: "6 min walk from BIT",
    slot: "Fits 90-min free block",
    offer: "15% off via Swiggy Dineout"
  },
  {
    name: "Toscano Express · Jayanagar",
    distance: "10 min walk",
    slot: "Table for 4 · 1:00 PM",
    offer: "Flat ₹150 off on ₹600"
  },
  {
    name: "Brahmin's Tiffin Corner",
    distance: "4 min walk",
    slot: "Express seating · 12:50 PM",
    offer: "Pre-booked slot available"
  }
];

const JOURNEY_STEPS = [
  { time: "10:30", text: "“You’re free at 12:45”: 6 batch-ready meals unlocked" },
  { time: "10:45", text: "Meal picked, cart held (no payment yet)" },
  { time: "11:15", text: "Drop confirmed! Payment captured & 1 consolidated kitchen ticket sent" },
  { time: "12:25", text: "Rider picked up all 12+ bags in a single trip · Pickup code issued" },
  { time: "12:40", text: "Bags scanned into Shelf B, sorted by section (Slot 14)" },
  { time: "12:46", text: "Collected in seconds · Handover scan closes order" }
];

// --- App State ---
let state = {
  filter: "all",
  batchCount: 9,
  batchTarget: 12,
  cart: null,
  activeDrop: "12:45 PM – 1:15 PM",
  stageIndex: -1, // -1 = no active order yet
  walletCredit: 0,
  pickupCode: "4829"
};

// --- Helpers ---
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function logMCP(type, msg) {
  const list = document.getElementById("mcpLog");
  const clock = document.getElementById("clockPill").textContent.replace(" AM", "").replace(" PM", "");
  const li = document.createElement("li");
  li.className = type; // "real" or "bell"
  li.textContent = `[${clock}] ${msg}`;
  list.prepend(li);
}

function setClock(timeStr) {
  document.getElementById("clockPill").textContent = timeStr;
}

// --- Render Functions ---
function renderMenu() {
  const grid = document.getElementById("menuGrid");
  const filtered = MENU_ITEMS.filter(item => {
    if (state.filter === "veg") return item.veg;
    if (state.filter === "under130") return item.price <= 130;
    return true;
  });

  grid.innerHTML = filtered.map(item => `
    <article class="menu-item">
      <div>
        <div class="menu-top">
          <h4>${item.name}</h4>
          <span class="diet-dot ${item.veg ? "" : "nonveg"}" title="${item.veg ? "Veg" : "Non-Veg"}"></span>
        </div>
        <p class="menu-meta">${item.vendor}</p>
        <p class="menu-meta">⏱ ${item.prepTag}</p>
      </div>
      <div class="menu-bottom">
        <span class="price">₹${item.price}</span>
        <button class="btn btn-outline btn-sm" onclick="addToCart(${item.id})">
          ${state.cart && state.cart.id === item.id ? "Selected ✓" : "Select"}
        </button>
      </div>
    </article>
  `).join("");
}

function renderBatchMeter() {
  const pct = Math.min(100, Math.round((state.batchCount / state.batchTarget) * 100));
  const unlocked = state.batchCount >= state.batchTarget;

  document.getElementById("batchCountText").textContent = unlocked
    ? `${state.batchCount} of ${state.batchTarget} · Unlocked!`
    : `${state.batchCount} of ${state.batchTarget} to unlock`;

  const fill = document.getElementById("batchProgress");
  fill.style.width = `${pct}%`;
  fill.classList.toggle("unlocked", unlocked);

  const tag = document.getElementById("batchStatusTag");
  tag.textContent = unlocked
    ? "Batch ready for 11:15 confirm"
    : `Waiting for ${state.batchTarget - state.batchCount} more`;
  tag.classList.toggle("unlocked", unlocked);
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const summary = document.getElementById("cartSummary");

  if (!state.cart) {
    container.className = "cart-empty";
    container.textContent = "No meal selected yet. Pick a dish from the Bell Menu.";
    summary.hidden = true;
    return;
  }

  container.className = "";
  container.innerHTML = `
    <div class="cart-line">
      <div>
        <strong>${state.cart.name}</strong>
        <div class="menu-meta">${state.activeDrop} · Shelf B</div>
      </div>
      <strong>₹${state.cart.price}</strong>
    </div>
  `;
  document.getElementById("cartSubtotal").textContent = `₹${state.cart.price}`;
  document.getElementById("cartTotal").textContent = `₹${state.cart.price + 5}`;
  summary.hidden = false;

  const btn = document.getElementById("lockOrderBtn");
  btn.textContent = state.stageIndex >= 1 ? "Order Locked ✓ (View Pickup)" : "Hold Cart (No Charge Yet)";
}

function renderSchedule() {
  const list = document.getElementById("scheduleList");
  list.innerHTML = SCHEDULE.map(row => `
    <div class="sched-row ${row.isBreak ? "is-break" : ""}">
      <div>
        <strong>${row.time}</strong> · ${row.title}
      </div>
      ${row.isBreak ? `<span class="break-pill">Bell Window</span>` : ""}
    </div>
  `).join("");
}

function renderDineout() {
  const grid = document.getElementById("dineoutGrid");
  grid.innerHTML = DINEOUT_SPOTS.map(spot => `
    <div class="dineout-card">
      <h4>${spot.name}</h4>
      <p class="menu-meta">${spot.distance}</p>
      <p class="menu-meta">🕒 ${spot.slot}</p>
      <p class="price" style="color: var(--orange-dark); font-size: 0.85rem;">${spot.offer}</p>
      <button class="btn btn-outline btn-sm" style="margin-top:6px;" onclick="bookTable('${spot.name}')">
        Hold Table via Dineout
      </button>
    </div>
  `).join("");
}

function renderJourney() {
  const list = document.getElementById("journeyList");
  list.innerHTML = JOURNEY_STEPS.map((step, idx) => {
    let cls = "";
    if (state.stageIndex > idx) cls = "done";
    else if (state.stageIndex === idx) cls = "current";
    return `
      <li class="journey-item ${cls}">
        <span class="journey-time">${step.time}</span>
        <span>${step.text}</span>
      </li>
    `;
  }).join("");

  const badge = document.getElementById("orderStageBadge");
  const title = document.getElementById("pickupTitle");
  const desc = document.getElementById("pickupDesc");
  const shelf = document.getElementById("shelfDetails");

  if (state.stageIndex < 1) {
    badge.textContent = "No Active Order";
    badge.classList.remove("ready");
    title.textContent = "Lock a meal from Bell Menu";
    desc.textContent = "Once confirmed at 11:15 AM, your bag is batched into one rider trip to Campus Gate Shelf.";
    shelf.hidden = true;
    return;
  }

  const current = JOURNEY_STEPS[state.stageIndex];
  badge.textContent = state.stageIndex >= 4 ? "Ready at Shelf B" : `Stage ${state.stageIndex + 1} of 6`;
  badge.classList.toggle("ready", state.stageIndex >= 4);
  title.textContent = current.text;
  desc.textContent = `Drop window: ${state.activeDrop} · ${state.cart ? state.cart.name : "Your meal"}`;
  shelf.hidden = state.stageIndex < 3;
  document.getElementById("pickupCode").textContent = state.pickupCode;
}

// --- Actions ---
window.addToCart = function (id) {
  const item = MENU_ITEMS.find(m => m.id === id);
  if (!item) return;
  state.cart = item;
  renderMenu();
  renderCart();
  logMCP("real", `Food.Cart → Added ${item.name} (₹${item.price})`);
  showToast(`Selected ${item.name}`);
};

window.bookTable = function (name) {
  logMCP("real", `Dineout.BookSlot → Requested table at ${name}`);
  showToast(`Table held at ${name} (fits your break!)`);
};

function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tabName));
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === `tab-${tabName}`));
}

// --- Event Listeners ---
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    state.filter = chip.dataset.filter;
    renderMenu();
  });
});

document.getElementById("inviteBtn").addEventListener("click", () => {
  state.batchCount += 1;
  renderBatchMeter();
  logMCP("bell", `Bell.BatchMeter → ${state.batchCount}/${state.batchTarget} classmates joined`);
  if (state.batchCount === state.batchTarget) {
    showToast("Batch unlocked! Drop will run at 12:45 PM.");
  } else {
    showToast("Classmate joined the batch!");
  }
});

document.getElementById("lockOrderBtn").addEventListener("click", () => {
  if (!state.cart) return;
  if (state.stageIndex >= 1) {
    switchTab("pickup");
    return;
  }
  state.stageIndex = 1;
  setClock("10:45 AM");
  logMCP("bell", `Bell.HoldCart → Cart held for ${state.activeDrop} (no charge until 11:15)`);
  renderCart();
  renderJourney();
  showToast("Cart held! No charge until cut-off.");
  switchTab("pickup");
});

document.getElementById("advanceStageBtn").addEventListener("click", () => {
  if (state.stageIndex < 1) {
    showToast("Select and hold a meal first.");
    return;
  }
  if (state.stageIndex >= JOURNEY_STEPS.length - 1) {
    showToast("Order completed! Enjoy your lunch.");
    return;
  }
  state.stageIndex += 1;
  const step = JOURNEY_STEPS[state.stageIndex];
  const suffix = step.time.startsWith("10") || step.time.startsWith("11") ? "AM" : "PM";
  setClock(`${step.time} ${suffix}`);
  logMCP(
    state.stageIndex === 2 || state.stageIndex === 3 ? "real" : "bell",
    `Step ${step.time} → ${step.text}`
  );
  renderJourney();
});

document.getElementById("simulateLateBtn").addEventListener("click", () => {
  state.walletCredit += 30;
  document.getElementById("walletPill").textContent = `Bell Credit: ₹${state.walletCredit}`;
  logMCP("bell", `Bell.Promise → Missed window detected! Auto-credited ₹30`);
  showToast("Bell Promise triggered: ₹30 auto-credited!");
});

document.getElementById("shiftDropBtn").addEventListener("click", () => {
  const nextDrop = document.getElementById("shiftSelect").value;
  state.activeDrop = nextDrop;
  document.getElementById("activeBreakTitle").textContent = `${nextDrop} · Updated Drop`;
  logMCP("bell", `Bell.LiveShift → Moved active drop to ${nextDrop}`);
  renderCart();
  renderJourney();
  showToast(`Order moved to ${nextDrop}`);
});

document.getElementById("timetableUpload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  logMCP("bell", `Bell.SectionSync → AI parsed "${file.name}" (3 break windows found)`);
  showToast(`Synced breaks from ${file.name}`);
});

// --- Init ---
renderMenu();
renderBatchMeter();
renderCart();
renderSchedule();
renderDineout();
renderJourney();
