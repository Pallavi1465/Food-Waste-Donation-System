// Handle Contact Form Submission
document.addEventListener('DOMContentLoaded', function() {
  const contactForm = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMsg');

  if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Get form data
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();

      // Validate form
      if (!name || !email || !subject || !message) {
        showMessage('Please fill in all fields!', 'error');
        return;
      }

      // Prepare data for backend
      const contactData = {
        name: name,
        email: email,
        subject: subject,
        message: message
      };

      try {
        // Send to backend
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(contactData)
        });

        if (response.ok) {
          showMessage('✅ Message sent successfully! We\'ll get back to you soon.', 'success');
          contactForm.reset();
        } else {
          showMessage('❌ Failed to send message. Please try again later.', 'error');
        }
      } catch (error) {
        console.error('Error sending message:', error);
        showMessage('❌ An error occurred. Please try again later.', 'error');
      }
    });
  }
});

// Function to display messages
function showMessage(message, type) {
  const formMsg = document.getElementById('formMsg');
  if (formMsg) {
    formMsg.textContent = message;
    formMsg.className = type;
    formMsg.style.display = 'block';

    // Auto-hide after 5 seconds
    setTimeout(() => {
      formMsg.style.display = 'none';
    }, 5000);
  }
}
