const MAX_FILE_SIZE = 1 * 1024 * 1024;
const DEFAULT_FILE_INFO = "PNG, JPG, WEBP, GIF, BMP, or TIFF up to 1 MB.";

const form = document.getElementById("ocr-form");
const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("image-input");
const fileInfo = document.getElementById("file-info");
const extractBtn = document.getElementById("extract-btn");
const statusMsg = document.getElementById("status-msg");
const errorMsg = document.getElementById("error-msg");
const resultSection = document.getElementById("result-section");
const resultText = document.getElementById("result-text");
const downloadBtn = document.getElementById("download-btn");
const copyBtn = document.getElementById("copy-btn");

let selectedFile = null;
let lastFilename = "extracted-text.txt";
let isBusy = false;
let dragCounter = 0;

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
  isBusy = isLoading;
  extractBtn.disabled = isLoading;
  fileInput.disabled = isLoading;
  dropZone.classList.toggle("disabled", isLoading);
  dropZone.setAttribute("aria-disabled", String(isLoading));
  extractBtn.textContent = isLoading ? "Extracting..." : "Extract Text";
  if (isLoading) {
    dragCounter = 0;
    dropZone.classList.remove("drag-over");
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

function hasFiles(event) {
  return Array.from(event.dataTransfer?.types || []).includes("Files");
}

function buildTxtFilename(file) {
  if (!file || !file.name) {
    return "extracted-text.txt";
  }
  const baseName = file.name.replace(/\.[^/.]+$/, "").trim();
  const safeName = baseName.replace(/[<>:"/\\|?*\x00-\x1F]/g, "_").trim();
  return `${safeName || "extracted-text"}.txt`;
}

function handleSelectedFile(file) {
  clearMessages();
  selectedFile = file || null;

  if (!selectedFile) {
    fileInfo.textContent = DEFAULT_FILE_INFO;
    return;
  }

  const sizeKB = (selectedFile.size / 1024).toFixed(1);
  fileInfo.textContent = `Selected: ${selectedFile.name} (${sizeKB} KB)`;

  const validationError = validateFile(selectedFile);
  if (validationError) {
    showError(validationError);
  }
}

fileInput.addEventListener("change", () => {
  handleSelectedFile(fileInput.files[0]);
});

dropZone.addEventListener("keydown", (event) => {
  if (isBusy) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});

["dragenter", "dragover", "drop"].forEach((eventName) => {
  window.addEventListener(eventName, (event) => {
    event.preventDefault();
  });
});

dropZone.addEventListener("dragenter", (event) => {
  event.preventDefault();
  if (isBusy || !hasFiles(event)) return;
  dragCounter += 1;
  dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  if (isBusy || !hasFiles(event)) return;
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "copy";
  }
});

dropZone.addEventListener("dragleave", (event) => {
  event.preventDefault();
  dragCounter = Math.max(0, dragCounter - 1);
  if (dragCounter === 0) {
    dropZone.classList.remove("drag-over");
  }
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dragCounter = 0;
  dropZone.classList.remove("drag-over");
  if (isBusy) return;

  const files = event.dataTransfer && event.dataTransfer.files;
  if (files && files.length > 0) {
    handleSelectedFile(files[0]);
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessages();

  const validationError = validateFile(selectedFile);
  if (validationError) {
    showError(validationError);
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);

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

    const extracted = data.text || "";
    resultText.value = extracted;
    copyBtn.disabled = !extracted;
    downloadBtn.disabled = !extracted;
    lastFilename = buildTxtFilename(selectedFile);
    resultSection.classList.remove("hidden");
  } catch (err) {
    showError(err.message || "Something went wrong while extracting text.");
  } finally {
    setLoading(false);
  }
});

downloadBtn.addEventListener("click", () => {
  if (!resultText.value) return;

  const blob = new Blob([resultText.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = lastFilename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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