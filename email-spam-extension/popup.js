window.onload = () => {
  chrome.runtime.sendMessage({ type: "GET_EMAIL" }, (response) => {
    document.getElementById("email_text").value = response.email || "";
  });

  document.getElementById("checkBtn").addEventListener("click", () => {
    const emailText = document.getElementById("email_text").value;

    console.log("📤 Sending to API:", emailText);

    fetch("http://localhost:5000/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailText })
    })
      .then(res => {
        console.log("📥 API response status:", res.status);
        return res.json();
      })
      .then(data => {
        console.log("✅ API returned:", data);
        const resultDiv = document.getElementById("result");
        const resultText = (data.result || "").toUpperCase().trim(); // chuẩn hóa

        resultDiv.innerText = resultText;

        // Reset class trước khi thêm class mới
        resultDiv.className = 'result'; // reset class gốc

        // Thêm class tương ứng dựa trên kết quả API
        if (resultText === "SPAM") {
          resultDiv.classList.add("spam");
        } else if (resultText === "NOT SPAM") {
          resultDiv.classList.add("notspam");
        } else {
          resultDiv.classList.add("unknown");
        }
      })      
      .catch(err => {
        console.error("❌ Fetch error:", err);
        const resultDiv = document.getElementById("result");
        resultDiv.innerText = "API ERROR!";
        
        // Thêm class khi có lỗi API
        resultDiv.className = 'result api-error';
      });
  });

  // Gửi feedback khi nhấn "Yes"
  document.getElementById("yesBtn").addEventListener("click", () => {
    const emailText = document.getElementById("email_text").value;
    const resultText = document.getElementById("result").innerText.trim();

    let label = "";
    if (resultText === "SPAM") {
      label = "spam";
    } else if (resultText === "NOT SPAM") {
      label = "ham";
    }

    if (label) {
      console.log("📤 Sending feedback:", label, emailText);
      fetch("http://localhost:5000/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailText, label: label })
      })
        .then(res => res.json())
        .then(data => {
          console.log("✅ Feedback response:", data);
        })
        .catch(err => console.error("❌ Feedback error:", err));
    }
  });

  // Gửi feedback khi nhấn "No"
  document.getElementById("noBtn").addEventListener("click", () => {
    const emailText = document.getElementById("email_text").value;
    const resultText = document.getElementById("result").innerText.trim();

    let label = "";
    if (resultText === "SPAM") {
      label = "ham"; // Đổi nhãn thành ham nếu nhấn "No"
    } else if (resultText === "NOT SPAM") {
      label = "spam"; // Đổi nhãn thành spam nếu nhấn "No"
    }

    if (label) {
      console.log("📤 Sending feedback:", label, emailText);
      fetch("http://localhost:5000/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailText, label: label })
      })
        .then(res => res.json())
        .then(data => {
          console.log("✅ Feedback response:", data);
        })
        .catch(err => console.error("❌ Feedback error:", err));
    }
  });
};
