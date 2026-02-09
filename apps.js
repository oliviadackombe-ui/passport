const TOTAL_STAMPS = 8;
const STORAGE_KEY = "care-tech-fest-stamps";

const passport = document.querySelector(".passport");
const openButton = document.querySelector(".open-passport");
const closeButton = document.querySelector(".close-passport");
const stampsGrid = document.querySelector(".stamps-grid");
const stampCount = document.querySelector(".count-value");
const pillCount = document.querySelector(".pill-count");
const fullyStamped = document.querySelector(".fully-stamped");
const downloadButton = document.querySelector(".download-cert");

const stampState = {
  collected: loadStamps(),
  lastAdded: null,
};

function loadStamps() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return [];
  }
  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed.filter((id) => Number.isInteger(id) && id >= 1 && id <= TOTAL_STAMPS);
    }
  } catch (error) {
    console.warn("Unable to parse stored stamps.", error);
  }
  return [];
}

function saveStamps() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stampState.collected));
}

function handleEventParam() {
  const params = new URLSearchParams(window.location.search);
  const eventParam = params.get("event");
  if (!eventParam) {
    return;
  }

  const stampId = Number.parseInt(eventParam, 10);
  if (Number.isInteger(stampId) && stampId >= 1 && stampId <= TOTAL_STAMPS) {
    if (!stampState.collected.includes(stampId)) {
      stampState.collected.push(stampId);
      stampState.collected.sort((a, b) => a - b);
      stampState.lastAdded = stampId;
      saveStamps();
    }
  }

  window.history.replaceState({}, document.title, window.location.pathname);
}

function renderStamps() {
  stampsGrid.innerHTML = "";
  stampState.collected.forEach((id) => {
    const tile = document.createElement("div");
    tile.className = "stamp-tile";

    const img = document.createElement("img");
    img.src = `/stamps/${id}.png`;
    img.alt = `Stamp ${id}`;

    const label = document.createElement("div");
    label.className = "stamp-id";
    label.textContent = `Event ${id}`;

    tile.append(img, label);
    stampsGrid.appendChild(tile);

    if (stampState.lastAdded === id) {
      tile.classList.add("thump");
      tile.addEventListener(
        "animationend",
        () => {
          tile.classList.remove("thump");
        },
        { once: true },
      );
    }
  });

  stampState.lastAdded = null;
}

function updateCounts() {
  const count = stampState.collected.length;
  stampCount.textContent = count;
  pillCount.textContent = count;
  fullyStamped.hidden = count !== TOTAL_STAMPS;
  downloadButton.disabled = count === 0;
}

function openPassport() {
  passport.dataset.state = "inside";
}

function closePassport() {
  passport.dataset.state = "cover";
}

function generateCertificatePdf() {
  const now = new Date();
  const date = now.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const text = `Care Tech Fest – 1 Certificate\\n\\nAwarded to: Guest\\nDate: ${date}`;
  const pdf = [
    "%PDF-1.3",
    "1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj",
    "2 0 obj <</Type /Pages /Kids [3 0 R] /Count 1>> endobj",
    "3 0 obj <</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources <</Font <</F1 5 0 R>>>>>> endobj",
    `4 0 obj <</Length ${text.length + 68}>> stream`,
    "BT /F1 24 Tf 80 700 Td",
    `(${text.replace(/\n/g, "\\n")}) Tj`,
    "ET endstream endobj",
    "5 0 obj <</Type /Font /Subtype /Type1 /BaseFont /Helvetica>> endobj",
    "xref",
    "0 6",
    "0000000000 65535 f ",
    "0000000010 00000 n ",
    "0000000060 00000 n ",
    "0000000114 00000 n ",
    "0000000276 00000 n ",
    "0000000412 00000 n ",
    "trailer <</Size 6 /Root 1 0 R>>",
    "startxref",
    "470",
    "%%EOF",
  ].join("\n");

  return new Blob([pdf], { type: "application/pdf" });
}

function downloadCertificate() {
  const blob = generateCertificatePdf();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "care-tech-fest-certificate.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

openButton.addEventListener("click", openPassport);
closeButton.addEventListener("click", closePassport);
downloadButton.addEventListener("click", downloadCertificate);

handleEventParam();
updateCounts();
renderStamps();
