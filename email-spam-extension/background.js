let lastEmail = "";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "CHECK_SPAM") {
    lastEmail = message.content;
    console.log("Email content saved to background.");
  } else if (message.type === "GET_EMAIL") {
    sendResponse({ email: lastEmail });
  }
});
