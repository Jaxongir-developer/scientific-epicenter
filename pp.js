// ==================== ELEMENTLARNI OLISH ====================
const cards = document.getElementById("cards");
const addCard = document.getElementById("addCard");
const navRight = document.querySelector(".nav-right");

// ==================== POP-UP ====================
const popup = document.createElement("div");
popup.id = "confirmPopup";
popup.className = "confirm-popup";
popup.innerHTML = `
  <div class="popup-content">
    <p id="confirmText"></p>
    <div class="popup-buttons">
      <button id="confirmYes">Yes</button>
      <button id="confirmNo">No</button>
    </div>
  </div>
`;
document.body.appendChild(popup);

const popupText = popup.querySelector("#confirmText");
const btnYes = popup.querySelector("#confirmYes");
const btnNo = popup.querySelector("#confirmNo");

// ==================== SAHIFA YUKLANGANDA OLDINGI PDF LARNI YUKLASH ====================
window.addEventListener("DOMContentLoaded", () => {
  const savedPDFs = JSON.parse(localStorage.getItem("pdfCards")) || [];
  savedPDFs.forEach(pdf => createCard(pdf.name, pdf.data));
});

// ==================== + TUGMASI BOSILGANDA PDF TANLASH ====================
addCard.addEventListener("click", () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/pdf";

  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;

      createCard(file.name, base64);

      const savedPDFs = JSON.parse(localStorage.getItem("pdfCards")) || [];
      savedPDFs.push({ name: file.name, data: base64 });
      localStorage.setItem("pdfCards", JSON.stringify(savedPDFs));
    };

    reader.readAsDataURL(file);
  };

  input.click();
});

// ==================== DIV YARATISH FUNKSIYASI ====================
function createCard(name, base64) {
  const newDiv = document.createElement("div");
  newDiv.className = "card";

  newDiv.innerHTML = `
    <p>${name}</p>
    <div class="card-icons">
      <button class="download-btn" title="Download">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
          <path d="M.5 9.9a.5.5 0 0 1 .5.5v3.1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10.4a.5.5 0 0 1 1 0v3.1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V10.4a.5.5 0 0 1 .5-.5z"/>
          <path d="M5.354 7.354a.5.5 0 0 0 .707 0L8 5.414l1.939 1.94a.5.5 0 1 0 .707-.708l-2.5-2.5a.5.5 0 0 0-.707 0l-2.5 2.5a.5.5 0 0 0 0 .708z"/>
          <path d="M8 1.5a.5.5 0 0 1 .5.5v6h-1v-6A.5.5 0 0 1 8 1.5z"/>
        </svg>
      </button>
      <button class="delete-btn" title="Delete">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
          <path d="M5.5 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5z"/>
          <path d="M8 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5z"/>
          <path d="M10.5 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5z"/>
          <path fill-rule="evenodd" d="M4.5 1a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1H15v1H1V1h3.5zm1 0v1h4V1h-4z"/>
        </svg>
      </button>
    </div>
  `;

  // ==================== ANIMATSIYA ====================
  newDiv.style.opacity = "0";
  newDiv.style.transform = "translateY(20px)";
  requestAnimationFrame(() => {
    newDiv.style.transition = "all 0.3s ease";
    newDiv.style.opacity = "1";
    newDiv.style.transform = "translateY(0)";
  });

  // ==================== PDF NI IFRAME ORQALI OCHISH ====================
  newDiv.addEventListener("click", (e) => {
    if(e.target.closest(".download-btn") || e.target.closest(".delete-btn")) return;
    const win = window.open("", "_blank");
    win.document.write(`<iframe src="${base64}" width="100%" height="100%" style="border:none;"></iframe>`);
  });

  // ==================== DOWNLOAD TUGMASI ====================
  newDiv.querySelector(".download-btn").addEventListener("click", e => {
    e.stopPropagation();
    popupText.textContent = "Download this file?";
    popup.classList.add("show");

    const yesHandler = () => {
      const a = document.createElement("a");
      a.href = base64;
      a.download = name;
      a.click();
      popup.classList.remove("show");
      cleanup();
    };

    const noHandler = () => {
      popup.classList.remove("show");
      cleanup();
    };

    function cleanup() {
      btnYes.removeEventListener("click", yesHandler);
      btnNo.removeEventListener("click", noHandler);
    }

    btnYes.addEventListener("click", yesHandler);
    btnNo.addEventListener("click", noHandler);
  });

  // ==================== DELETE TUGMASI ====================
  newDiv.querySelector(".delete-btn").addEventListener("click", e => {
    e.stopPropagation();
    popupText.textContent = "Delete this file?";
    popup.classList.add("show");

    const yesHandler = () => {
      let savedPDFs = JSON.parse(localStorage.getItem("pdfCards")) || [];
      savedPDFs = savedPDFs.filter(pdf => pdf.data !== base64);
      localStorage.setItem("pdfCards", JSON.stringify(savedPDFs));
      newDiv.remove();
      popup.classList.remove("show");
      cleanup();
    };

    const noHandler = () => {
      popup.classList.remove("show");
      cleanup();
    };

    function cleanup() {
      btnYes.removeEventListener("click", yesHandler);
      btnNo.removeEventListener("click", noHandler);
    }

    btnYes.addEventListener("click", yesHandler);
    btnNo.addEventListener("click", noHandler);
  });

  // ==================== CARDNI CARDLAR ORQASIDA KO‘RSATISH ====================
  cards.insertBefore(newDiv, cards.firstChild);
}

// ==================== NAVBAR SEARCH ====================
const searchDiv = document.createElement("div");
searchDiv.className = "nav-search";
searchDiv.style.display = "none";
searchDiv.innerHTML = `<input type="text" placeholder="Search...">`;
navRight.appendChild(searchDiv);

const searchInput = searchDiv.querySelector("input");

navRight.addEventListener("click", (e) => {
  if(e.target !== searchInput) {
    searchDiv.style.display = searchDiv.style.display === "block" ? "none" : "block";
    searchInput.focus();
  }
});

// PDFlarni filter qilish
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const allCards = document.querySelectorAll(".card");

  allCards.forEach(card => {
    const name = card.querySelector("p").textContent.toLowerCase();
    card.style.display = name.includes(query) ? "flex" : "none";
  });
});


const navLinks = document.querySelectorAll(".nav-menu a");

navLinks.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    const targetId = link.getAttribute("data-target");
    let targetEl;

    if(targetId === "top") {
      targetEl = document.body; // sahifa boshiga scroll
    } else {
      targetEl = document.getElementById(targetId);
    }

    if(targetEl){
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
  });
});


const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

// Hamburger bosilganda menu toggle
hamburger.addEventListener("click", () => {
  navMenu.classList.toggle("show");
});

// Nav linklar bosilganda smooth scroll
const navLinkss = document.querySelectorAll(".nav-menu a");

navLinkss.forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const targetId = link.getAttribute("data-target");
    let targetEl;

    if(targetId === "top") {
      targetEl = document.body;
    } else {
      targetEl = document.getElementById(targetId);
    }

    if(targetEl){
      targetEl.scrollIntoView({ behavior: "smooth" });
    }

    // Mobil holatda link bosilganda menu yopilsin
    if(navMenu.classList.contains("show")){
      navMenu.classList.remove("show");
    }
  });
});

