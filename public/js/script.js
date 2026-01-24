document.getElementById("donationForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const donorData = {
    donorName: document.getElementById("donorName").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    foodType: document.getElementById("foodType").value,
    quantity: document.getElementById("quantity").value,
    address: document.getElementById("address").value,
    date: new Date().toLocaleString()
  };

  let donations = JSON.parse(localStorage.getItem("donations")) || [];
  donations.push(donorData);
  localStorage.setItem("donations", JSON.stringify(donations));

  document.getElementById("donationForm").reset();
  document.getElementById("successMsg").classList.remove("hidden");
  document.getElementById("aiResult").innerHTML = data.analysis;


  setTimeout(() => {
    document.getElementById("successMsg").classList.add("hidden");
  }, 3000);
});
async function analyzeFood(base64Data) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "Analyze this food image." },
            { type: "input_image", image_url: `data:image/jpeg;base64,${base64Data}` }
          ]
        }
      ]
    });

    return response.choices[0].message.content;

  } catch (err) {
    console.log(err);
    return "❌ AI error";
  }
}

// ---- AI Suggestion Code ----
async function getAISuggestion(foodType, quantity) {
  try {
    const response = await fetch("http://localhost:3000/generate-suggestion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ foodType, quantity })
    });

    const data = await response.json();
    return data.suggestion;
  } catch (error) {
    console.log(error);
    return "⚠️ Error: Could not generate AI suggestion.";
  }
}

(async () => {
  const suggestion = await getAISuggestion(donorData.foodType, donorData.quantity);
  document.getElementById("successMsg").innerHTML += `<br><strong>AI Suggestion:</strong> ${suggestion}`;
})();
