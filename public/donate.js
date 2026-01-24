// DOM Elements

// ---------------- SECURITY CHECK ----------------
// Admins and Receivers should NOT see this page. Redirect them.
(function () {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    if (user.role === 'admin') {
      alert("⚠️ Admins cannot Donate. Redirecting to Dashboard.");
      window.location.href = 'admin.html';
    } else if (user.role === 'receiver') {
      alert("⚠️ Receivers cannot Donate. Redirecting to Feed.");
      window.location.href = 'feed.html';
    }
  }
})();

const form = document.getElementById("donationForm");
const modal = document.getElementById("donationModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const submitAnotherBtn = document.getElementById("submitAnother");
const donationSummary = document.getElementById("donationSummary");
const foodImageInput = document.getElementById("foodImage");

// ================= IMAGE PREVIEW =================
const imgPreview = document.createElement("img");
imgPreview.style.maxWidth = "200px";
imgPreview.style.display = "block";
imgPreview.style.margin = "10px 0";
// Insert preview after the file input
if (foodImageInput && foodImageInput.parentNode) {
  foodImageInput.parentNode.insertBefore(imgPreview, foodImageInput.nextSibling);

  foodImageInput.addEventListener("change", () => {
    const file = foodImageInput.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        imgPreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      imgPreview.src = "";
    }
  });
}

// ================= FORM SUBMISSION =================
// ================= FORM SUBMISSION =================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Prevent double submission
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.innerText = "Processing...";

  // Create FormData object
  const formData = new FormData();
  formData.append("name", document.getElementById("donorName").value);
  formData.append("email", document.getElementById("email").value);
  formData.append("phone", document.getElementById("phone").value);
  formData.append("food", document.getElementById("foodType").value);
  formData.append("quantity", document.getElementById("quantity").value);
  formData.append("address", document.getElementById("address").value);

  if (foodImageInput.files[0]) {
    formData.append("foodImage", foodImageInput.files[0]);
  }

  try {
    const res = await fetch("/donate", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (res.ok && data.success) {
      // Success: Show Modal
      donationSummary.innerText = data.message || "Thank you! Your donation has been recorded.";
      modal.classList.remove("hidden");
      modal.setAttribute("aria-hidden", "false");

      // Reset form
      form.reset();
      imgPreview.src = "";
    } else {
      // Error from server
      alert(data.message || data.error || "Error submitting donation.");
    }

  } catch (err) {
    console.error("Submission error:", err);
    alert("Something went wrong. Please try again later.");
  } finally {
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.innerText = "Submit Donation";
  }
});

// ================= MODAL HANDLERS =================
const closeModal = () => {
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
};

if (modalCloseBtn) modalCloseBtn.onclick = closeModal;
if (submitAnotherBtn) {
  submitAnotherBtn.onclick = () => {
    closeModal();
    document.getElementById("donorName").focus();
  };
}

// Close on overlay click
const overlay = document.querySelector('.donation-modal-overlay');
if (overlay) overlay.onclick = closeModal;



