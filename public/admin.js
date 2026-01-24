
// ---------------- SECURITY CHECK ----------------
// If user is NOT admin, kick them out immediately
(function () {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'admin') {
    alert("⛔ Access Denied! Admins only.");
    window.location.href = 'index.html';
  }
})();

let donationsCache = [];
let requestsCache = [];

donationsTab.addEventListener("click", () => {
  donationsTab.classList.add("active");
  requestsTab.classList.remove("active");
  donationsTable.classList.remove("hidden");
  requestsTable.classList.add("hidden");
});

requestsTab.addEventListener("click", () => {
  requestsTab.classList.add("active");
  donationsTab.classList.remove("active");
  requestsTable.classList.remove("hidden");
  donationsTable.classList.add("hidden");
});

// ---------------- LOAD DONATIONS ----------------
async function loadDonations() {
  const tbody = document.getElementById('donationData');
  tbody.innerHTML = '';

  try {
    const res = await fetch('/api/donations');
    donationsCache = await res.json();

    if (!donationsCache || donationsCache.length === 0) {
      tbody.innerHTML = "<tr><td colspan='6'>No donation data found.</td></tr>";
    }

    donationsCache.forEach(d => {
      const date = d.createdAt ? new Date(d.createdAt).toLocaleString() : '-';

      const row = `
        <tr>
          <td>${d.name || '-'}</td>
          <td>${d.phone || '-'}</td>
          <td>${d.food || d.foodType || '-'}</td>
          <td>${d.quantity || '-'}</td>
          <td>${d.address || '-'}</td>
          <td>
            ${d.receiverName ? `<b>${d.receiverName}</b><br>${d.receiverPhone || ''}<br>${d.receiverAddress || ''}` : '-'}
          </td>
          <td>${d.aiCheck || '-'}</td>
          <td><span class="status-badge ${d.status}">${d.status || 'available'}</span></td>
          <td>${date}</td>
        </tr>`;
      tbody.innerHTML += row;
    });

  } catch (err) {
    tbody.innerHTML = "<tr><td colspan='6'>Error loading donations.</td></tr>";
  }
}

// ---------------- LOAD REQUESTS ----------------
async function loadRequests() {
  const tbody = document.getElementById('requestData');
  tbody.innerHTML = '';

  try {
    const res = await fetch('/api/requests');
    requestsCache = await res.json();

    if (!requestsCache || requestsCache.length === 0) {
      tbody.innerHTML = "<tr><td colspan='7'>No request data found.</td></tr>";
      return;
    }

    requestsCache.forEach(r => {
      const needParts = (r.need || '').split('|').map(s => s.trim());
      const foodType = needParts[0] || '-';
      const quantity = needParts[1] || '-';
      const date = r.createdAt ? new Date(r.createdAt).toLocaleString() : '-';

      tbody.innerHTML += `
        < tr >
          <td>${r.name || '-'}</td>
          <td>${r.ngo || '-'}</td>
          <td>${r.phone || '-'}</td>
          <td>${foodType}</td>
          <td>${quantity}</td>
          <td>${r.address || '-'}</td>
          <td>${date}</td>
          <td>
            ${r.status !== "completed"
          ? `<button class="complete-btn" onclick="markAsCompleted('${r._id}')">Mark Completed</button>`
          : `✔ Completed`
        }
          </td>
        </tr >
        `;
    });

  } catch (err) {
    tbody.innerHTML = "<tr><td colspan='7'>Error loading requests.</td></tr>";
  }
}

// ----------- UPDATE REQUEST STATUS BUTTON -----------
async function markAsCompleted(id) {
  if (!confirm("Mark this request as completed?")) return;

  await fetch(`/ api / requests / ${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "completed" })
  });

  alert("Request marked as completed!");
  loadRequests();
}

// ------------ CLEAR LOCAL STORAGE BUTTON ------------
document.getElementById("clearData").addEventListener("click", async () => {
  if (!confirm("Are you sure you want to clear ALL stored data? This cannot be undone.")) return;

  try {
    const res = await fetch('/api/admin/clear', { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      localStorage.clear();
      document.getElementById('donationData').innerHTML = "<tr><td colspan='6'>No donation data found.</td></tr>";
      document.getElementById('requestData').innerHTML = "<tr><td colspan='7'>No request data found.</td></tr>";
      alert(data.message);
      // Reload to ensure fresh state
      window.location.reload();
    } else {
      alert("Failed to clear data: " + (data.error || "Unknown error"));
    }
  } catch (err) {
    console.error("Error clearing data:", err);
    alert("An error occurred while clearing data.");
  }
});

// ------------ RUN ON PAGE LOAD ------------
window.onload = () => {
  loadDonations();
  loadRequests();
};
