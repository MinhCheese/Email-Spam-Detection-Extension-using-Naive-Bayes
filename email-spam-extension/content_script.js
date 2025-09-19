function getEmailAndCheckSpam() {
  const emailBody = document.querySelector(".a3s");
  if (!emailBody) return;

  const content = emailBody.innerText;

  // Gửi thẳng tới API luôn
  fetch("http://localhost:5000/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: content })
  })
    .then(res => res.json())
    .then(data => {
      console.log("✅ Result:", data.result);

      // Gắn kết quả vào UI của Gmail (góc trên bên phải)
      let tag = document.getElementById("spam-check-tag");
      if (!tag) {
        tag = document.createElement("div");
        tag.id = "spam-check-tag";
        tag.style.cssText = `
          position: fixed;
          top: 60px;
          right: 30px;
          z-index: 9999;
          background: ${data.result === "SPAM" ? "#f44336" : "#4caf50"};
          color: white;
          padding: 10px;
          border-radius: 5px;
          font-weight: bold;
        `;
        document.body.appendChild(tag);
      }
      tag.innerText = "SPAM CHECK: " + data.result;
    })
    .catch(err => {
      console.error("❌ Error checking spam:", err);
    });
}

let lastChecked = "";

setInterval(() => {
  const emailBody = document.querySelector(".a3s");
  if (emailBody) {
    const currentText = emailBody.innerText;
    if (currentText && currentText !== lastChecked) {
      lastChecked = currentText;
      getEmailAndCheckSpam();
    }
  }
}, 3000);
