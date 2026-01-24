
// ---------------- SECURITY CHECK ----------------
// Donors should NOT see this page. Redirect them to Donate page.
(function () {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.role === 'donor') {
    alert("⛔ Donors cannot Request food. Redirecting to Donate page.");
    window.location.href = 'donate.html';
  }
})();

document.getElementById("requestForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const ngo = document.getElementById("ngo").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const foodType = document.getElementById("foodType").value.trim();
  const quantity = document.getElementById("quantity").value.trim();

  if (!name || !phone || !address || !foodType || !quantity) {
    alert("⚠️ Please fill all required fields!");
    return;
  }

  // Payload matches the backend expectation
  const payload = {
    name,
    phone,
    address,
    need: `${foodType} | ${quantity}`,
    ngo: ngo || ""
  };

  const msg = document.getElementById("msg"); // Use the message element in HTML

  try {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await res.json();

    if (res.ok) {
      msg.textContent = "✅ Request submitted successfully! We will contact you.";
      msg.style.color = "green";

      // Optional: Show modal if it exists (but simple msg is enough for now)
      document.getElementById("requestForm").reset();
    } else {
      msg.textContent = result.error || "❌ Failed to submit request.";
      msg.style.color = "red";
    }

  } catch (err) {
    console.error("Request submit error:", err);
    msg.innerText = "⚠️ Server error. Try again later.";
    msg.style.color = "red";
  }
});
