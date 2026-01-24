
// ---------------- SECURITY CHECK ----------------
// Donors and Admins should NOT see this page.
(function () {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    if (user.role === 'donor') {
      alert("⛔ Donors cannot view the Receiver Feed. Redirecting to Donate page.");
      window.location.href = 'donate.html';
    } else if (user.role === 'admin') {
      alert("⚠️ Admins cannot view the Receiver Feed. Redirecting to Dashboard.");
      window.location.href = 'admin.html';
    }
  }
})();

// ---------------- NOTIFICATION LOGIC ----------------
let lastDonationCount = 0;

async function requestNotificationPermission() {
  if ("Notification" in window) {
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }
}

async function checkForNewFood() {
  try {
    const res = await fetch("/api/donations");
    const allDonations = await res.json();
    const available = allDonations.filter(d => d.status === "available");

    // If running for first time, just sync count
    if (lastDonationCount === 0) {
      lastDonationCount = available.length;
      return;
    }

    // If new food added
    if (available.length > lastDonationCount) {
      if (Notification.permission === "granted") {
        new Notification("New Food Available! 🍱", {
          body: "A new donation has just been added near you.",
          icon: "/images/donate.svg"
        });
      } else {
        // Fallback for non-notification users
        alert("🔔 New Food Available! Refresh the page to see it.");
      }
      // Refresh feed automatically
      loadFeed();
    }

    lastDonationCount = available.length;

  } catch (err) {
    console.log("Polling error:", err);
  }
}

// Check every 15 seconds
setInterval(checkForNewFood, 15000);

async function loadFeed() {
  // Request permission immediately
  requestNotificationPermission();

  const container = document.getElementById("feedContainer");

  try {
    const res = await fetch("/api/donations");
    const allDonations = await res.json();
    const availableDonations = allDonations.filter(d => d.status === "available");

    if (availableDonations.length === 0) {
      container.innerHTML = "<p style='text-align:center; width:100%;'>No food donations available right now.</p>";
      return;
    }

    container.innerHTML = availableDonations.map(d => {
      let badgeHtml = d.aiCheck && d.aiCheck.includes("Safe")
        ? `<span class="badge badge-safe"><i class="fas fa-check-circle"></i> AI Verified: Safe</span>`
        : `<span class="badge badge-manual"><i class="fas fa-exclamation-circle"></i> Manual Check Req.</span>`;

      const imageSrc = d.image ? `/${d.image.replace(/\\/g, '/')}` : 'https://via.placeholder.com/400x300?text=No+Image';

      return `
        <div class="card">
          <img src="${imageSrc}" alt="${d.food}" class="card-img">
          <div class="card-body">
            ${badgeHtml}
            <div class="food-title">${d.food}</div>
            <div class="info-row"><i class="fas fa-box"></i><span>Quantity: ${d.quantity}</span></div>
            <div class="info-row"><i class="fas fa-map-marker-alt"></i><span>${d.address}</span></div>
            <div class="info-row"><i class="fas fa-user"></i><span>Donor: ${d.name}</span></div>
            <div class="info-row"><i class="fas fa-clock"></i><span>${new Date(d.createdAt).toLocaleDateString()}</span></div>
          </div>
          <div class="card-footer">
            <button class="btn-claim" onclick="openDeliveryModal('${d._id}')">Claim This Food</button>
          </div>
        </div>`;
    }).join("");

  } catch (err) {
    container.innerHTML = "<p style='text-align:center; width:100%; color:red;'>Error loading feed.</p>";
  }
}

// 1. Open Delivery Modal instead of Claiming immediately
function openDeliveryModal(id) {
  const token = localStorage.getItem('token');
  if (!token) {
    alert("🔒 You must be logged in to claim food.");
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('claimId').value = id;
  document.getElementById('deliveryModal').style.display = 'flex';
  document.getElementById('deliveryModal').classList.remove('hidden');
}

function closeDeliveryModal() {
  document.getElementById('deliveryModal').style.display = 'none';
}

function closeContactModal() {
  document.getElementById('contactModal').style.display = 'none';
}

// 2. Handle Form Submission
document.getElementById('deliveryForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('claimId').value;
  const receiverName = document.getElementById('recvName').value;
  const receiverPhone = document.getElementById('recvPhone').value;
  const receiverAddress = document.getElementById('recvAddress').value;

  try {
    const res = await fetch(`/api/donations/${id}/claim`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverName, receiverPhone, receiverAddress })
    });

    const result = await res.json();

    if (res.ok) {
      closeDeliveryModal();

      // Show Success/Contact Modal
      const modal = document.getElementById('contactModal');
      document.getElementById('donorPhone').innerText = result.donation.phone;
      document.getElementById('callBtn').href = `tel:${result.donation.phone}`;

      modal.style.display = "flex";
      modal.classList.remove("hidden");

      loadFeed();
    } else {
      alert("Error: " + (result.error || result.message));
    }
  } catch (err) {
    alert("Network error. Please try again.");
  }
});

window.onload = loadFeed;
