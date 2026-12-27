const MAX_FILE_SIZE = 1 * 1024 * 1024;

const form = document.getElementById("ocr-form");
const fileInput = document.getElementById("image-input");
const fileInfo = document.getElementById("file-info");
const extractBtn = document.getElementById("extract-btn");
const statusMsg = document.getElementById("status-msg");
const errorMsg = document.getElementById("error-msg");
const resultSection = document.getElementById("result-section");
const resultText = document.getElementById("result-text");
const copyBtn = document.getElementById("copy-btn");

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

function clearMessages() {
  errorMsg.textContent = "";
  errorMsg.classList.add("hidden");
  statusMsg.textContent = "";
  statusMsg.classList.add("hidden");
}

function setLoading(isLoading) {
  extractBtn.disabled = isLoading;
  fileInput.disabled = isLoading;
  extractBtn.textContent = isLoading ? "Extracting..." : "Extract Text";
  if (isLoading) {
    statusMsg.textContent = "Processing image with OCR.space...";
    statusMsg.classList.remove("hidden");
  } else {
    statusMsg.textContent = "";
    statusMsg.classList.add("hidden");
  }
}

function validateFile(file) {
  if (!file) {
    return "Please select an image file first.";
  }
  if (!file.type || !file.type.startsWith("image/")) {
    return "Invalid file type. Please choose an image file.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "File exceeds the 1 MB limit. Please choose a smaller image.";
  }
  return null;
}

fileInput.addEventListener("change", () => {
  clearMessages();
  const file = fileInput.files[0];
  if (!file) {
    fileInfo.textContent = "PNG, JPG, WEBP, GIF, BMP, or TIFF up to 1 MB.";
    return;
  }

  const sizeKB = (file.size / 1024).toFixed(1);
  fileInfo.textContent = `Selected: ${file.name} (${sizeKB} KB)`;

  const validationError = validateFile(file);
  if (validationError) {
    showError(validationError);
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessages();

  const file = fileInput.files[0];
  const validationError = validateFile(file);
  if (validationError) {
    showError(validationError);
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  setLoading(true);
  resultSection.classList.add("hidden");

  try {
    const response = await fetch("/api/ocr", {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || `Request failed with status ${response.status}`);
    }

    resultText.value = data.text || "";
    resultSection.classList.remove("hidden");
  } catch (err) {
    showError(err.message || "Something went wrong while extracting text.");
  } finally {
    setLoading(false);
  }
});

copyBtn.addEventListener("click", async () => {
  if (!resultText.value) return;
  try {
    await navigator.clipboard.writeText(resultText.value);
    copyBtn.textContent = "Copied";
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1500);
  } catch {
    showError("Could not copy text to clipboard.");
  }
});