(() => {
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const stack = $("toastStack");
    if (!stack) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = msg;
    stack.appendChild(item);
    setTimeout(() => item.remove(), 3200);
  }

  function copyWithSpark(text, e) {
    if (!text || !text.trim()) {
      showToast("هیچ دەقەک بۆ کۆپیکرنێ نینە.");
      return;
    }
    navigator.clipboard?.writeText(text.trim());
    if (e && window.spawnCopySparks) {
      window.spawnCopySparks(e.clientX, e.clientY);
    }
    showToast("ب سەرکەفتی هاتە کۆپیکرن!");
  }

  // Tabs & Sliding Glider
  const tabs = Array.from(document.querySelectorAll(".nav-tab"));
  const sections = Array.from(document.querySelectorAll(".panel-section"));
  const glider = $("tabGlider");

  function moveGliderTo(btn) {
    if (!btn || !glider) return;
    glider.style.width = `${btn.offsetWidth}px`;
    glider.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      moveGliderTo(btn);

      const target = btn.dataset.tab;
      sections.forEach((sec) => {
        sec.classList.toggle("active", sec.id === `tab-${target}`);
      });
    });
  });

  window.addEventListener("load", () => {
    const active = document.querySelector(".nav-tab.active");
    if (active) moveGliderTo(active);
  });
  window.addEventListener("resize", () => {
    const active = document.querySelector(".nav-tab.active");
    if (active) moveGliderTo(active);
  });

  // API Status & Modal
  function refreshApiStatusUI() {
    const live = window.ZamanzanAPI.hasKey();
    const dot = $("apiStatusDot");
    const label = $("apiStatusLabel");
    const engineBadge = $("textEngineBadge");
    if (dot) dot.classList.toggle("live", live);
    if (label) label.textContent = live ? "API چالاکە (Live)" : "دۆخێ تاقیکرنەوێ (Demo)";
    if (engineBadge) {
      engineBadge.textContent = live
        ? `مۆدێلێ زیندی: ${window.ZamanzanAPI.getConfig().model}`
        : "دۆخێ تاقیکرنەوێ (Demo)";
    }
  }

  $("openApiModalBtn")?.addEventListener("click", () => {
    const cfg = window.ZamanzanAPI.getConfig();
    $("apiProviderSelect").value = cfg.provider;
    $("apiKeyInput").value = cfg.apiKey;
    $("apiModelInput").value = cfg.model;
    $("apiEndpointInput").value = cfg.endpoint;
    $("apiTestFeedback").textContent = "";
    $("apiModalBackdrop").classList.add("open");
  });

  $("closeApiModalBtn")?.addEventListener("click", () => {
    $("apiModalBackdrop").classList.remove("open");
  });

  $("toggleKeyVisibilityBtn")?.addEventListener("click", () => {
    const inp = $("apiKeyInput");
    inp.type = inp.type === "password" ? "text" : "password";
  });

  $("saveApiConfigBtn")?.addEventListener("click", () => {
    window.ZamanzanAPI.saveConfig({
      provider: $("apiProviderSelect").value,
      apiKey: $("apiKeyInput").value,
      model: $("apiModelInput").value,
      endpoint: $("apiEndpointInput").value
    });
    refreshApiStatusUI();
    $("apiModalBackdrop").classList.remove("open");
    showToast("ڕێکخستنێن APIـێ هاتنە پاشەکەفتکرن.");
  });

  $("clearApiConfigBtn")?.addEventListener("click", () => {
    window.ZamanzanAPI.clearConfig();
    $("apiKeyInput").value = "";
    refreshApiStatusUI();
    $("apiTestFeedback").textContent = "کلیلێ APIـێ هاتە ژێبرن.";
    showToast("کلیلێ APIـێ هاتە ژێبرن.");
  });

  $("testApiConnectionBtn")?.addEventListener("click", async () => {
    window.ZamanzanAPI.saveConfig({
      provider: $("apiProviderSelect").value,
      apiKey: $("apiKeyInput").value,
      model: $("apiModelInput").value,
      endpoint: $("apiEndpointInput").value
    });
    refreshApiStatusUI();
    const fb = $("apiTestFeedback");
    fb.textContent = "پشکنینا پەیوەندیێ بەردەوامە...";
    try {
      const out = await window.ZamanzanAPI.translateToBadini("Hello", "English");
      fb.style.color = "#34d399";
      fb.textContent = `پەیوەندی سەرکەفتی بوو: ${out.slice(0, 80)}`;
    } catch (err) {
      fb.style.color = "#fb7185";
      fb.textContent = `سەرنەکەفت: ${err.message}`;
    }
  });

  // 1. Text Translation
  const sourceInput = $("sourceTextInput");
  const counterEl = $("charCounter");

  function updateCounter() {
    const val = sourceInput.value || "";
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    counterEl.textContent = `${val.length} پیت | ${words} پەیڤ`;
  }

  sourceInput?.addEventListener("input", updateCounter);
  $("clearTextBtn")?.addEventListener("click", () => {
    sourceInput.value = "";
    $("textResultOutput").textContent = "";
    updateCounter();
  });

  document.querySelectorAll("[data-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sourceInput.value =
        btn.dataset.sample === "hello"
          ? "Hello! Welcome to Zamanzan, where languages connect smoothly."
          : "Modern software engineering combines clean architecture, responsive motion, and real-time APIs.";
      updateCounter();
    });
  });

  $("translateTextBtn")?.addEventListener("click", async () => {
    const txt = sourceInput.value.trim();
    if (!txt) {
      showToast("سەرەتا دەقەکێ بنڤیسە.");
      return;
    }
    const outBox = $("textResultOutput");
    outBox.textContent = "وەردگێڕیت بۆ کوردی (بادینی)...";
    try {
      const res = await window.ZamanzanAPI.translateToBadini(txt, $("sourceLangSelect").value);
      outBox.textContent = res;
    } catch (err) {
      outBox.textContent = `خەلەتی: ${err.message}`;
    }
  });

  $("copyTextResultBtn")?.addEventListener("click", (e) => {
    copyWithSpark($("textResultOutput").textContent, e);
  });

  $("speakBadiniBtn")?.addEventListener("click", () => {
    const text = $("textResultOutput").textContent.trim();
    if (!text || !("speechSynthesis" in window)) {
      showToast("دەقەکێ وەرگێڕایی هەلبژێرە.");
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ar";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  });

  // 2. Audio Recording & Upload
  let mediaRecorder = null;
  let audioChunks = [];
  let timerInterval = null;
  let secondsElapsed = 0;

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        resolve(res.split(",")[1] || "");
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  $("toggleRecordBtn")?.addEventListener("click", async () => {
    const btn = $("toggleRecordBtn");
    if (!mediaRecorder || mediaRecorder.state === "inactive") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunks = [];
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunks.push(ev.data);
        };
        mediaRecorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          const file = new File([blob], "recording.webm", { type: blob.type });
          $("audioFileName").textContent = "تۆمارا مایکرۆفۆنی";
          $("audioTranscriptBox").textContent = "شیکارکرنا دەنگی...";
          try {
            const b64 = await fileToBase64(file);
            const res = await window.ZamanzanAPI.processAudioToBadini({
              base64Audio: b64,
              mimeType: file.type
            });
            $("audioTranscriptBox").textContent = res.transcript;
            $("audioBadiniResultBox").textContent = res.badini;
          } catch (err) {
            $("audioTranscriptBox").textContent = `خەلەتی: ${err.message}`;
          }
        };

        mediaRecorder.start();
        btn.classList.add("recording");
        $("recordBtnText").textContent = "راگرتنا تۆمارکرنێ";
        if (window.ZamanzanWave) window.ZamanzanWave.active = true;
        secondsElapsed = 0;
        timerInterval = setInterval(() => {
          secondsElapsed++;
          const m = String(Math.floor(secondsElapsed / 60)).padStart(2, "0");
          const s = String(secondsElapsed % 60).padStart(2, "0");
          $("recTimer").textContent = `${m}:${s}`;
        }, 1000);
      } catch {
        showToast("دەستپێگەهشتن ب مایکرۆفۆنی نەهاتە دان.");
      }
    } else {
      mediaRecorder.stop();
      btn.classList.remove("recording");
      $("recordBtnText").textContent = "دەستپێکرنا تۆمارکرنێ";
      if (window.ZamanzanWave) window.ZamanzanWave.active = false;
      clearInterval(timerInterval);
    }
  });

  $("audioFileInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    $("audioFileName").textContent = file.name;
    $("audioTranscriptBox").textContent = "خوێندنا فایلێ دەنگی...";
    if (window.ZamanzanWave) window.ZamanzanWave.active = true;
    try {
      const b64 = await fileToBase64(file);
      const res = await window.ZamanzanAPI.processAudioToBadini({
        base64Audio: b64,
        mimeType: file.type || "audio/mp3"
      });
      $("audioTranscriptBox").textContent = res.transcript;
      $("audioBadiniResultBox").textContent = res.badini;
    } catch (err) {
      $("audioTranscriptBox").textContent = `خەلەتی: ${err.message}`;
    } finally {
      if (window.ZamanzanWave) window.ZamanzanWave.active = false;
    }
  });

  $("copyAudioResultBtn")?.addEventListener("click", (e) => {
    copyWithSpark($("audioBadiniResultBox").textContent, e);
  });

  // 3. Image OCR
  let selectedImageFile = null;

  function setImagePreview(file) {
    selectedImageFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      const img = $("imagePreviewImg");
      img.src = reader.result;
      img.hidden = false;
      $("imagePlaceholder").style.display = "none";
    };
    reader.readAsDataURL(file);
  }

  $("imageFileInput")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) setImagePreview(f);
  });

  const dropzone = $("imageDropzone");
  dropzone?.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
  dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
  dropzone?.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) setImagePreview(f);
  });

  $("sampleImageBtn")?.addEventListener("click", () => {
    const c = document.createElement("canvas");
    c.width = 520;
    c.height = 200;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("ZAMANZAN BADINI TRANSLATOR", 36, 84);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "20px sans-serif";
    ctx.fillText("Fast, Clear & Modern Language Studio", 36, 132);
    c.toBlob((blob) => {
      if (blob) setImagePreview(new File([blob], "sample-zamanzan.png", { type: "image/png" }));
    });
  });

  $("processImageBtn")?.addEventListener("click", async () => {
    if (!selectedImageFile) {
      showToast("سەرەتا وێنەیەکێ هەلبژێرە یان وێنەیێ نموونە تاقی بکە.");
      return;
    }
    const laser = $("imageLaserBeam");
    laser.classList.add("scanning");
    $("ocrExtractedText").textContent = "لێزەر یێ دەقی ژ وێنەی دەرئێخیت...";
    $("imageBadiniResult").textContent = "وەردگێڕیت بۆ کوردی (بادینی)...";
    try {
      const b64 = await fileToBase64(selectedImageFile);
      const res = await window.ZamanzanAPI.processImageToBadini({
        base64Image: b64,
        mimeType: selectedImageFile.type || "image/png"
      });
      $("ocrExtractedText").textContent = res.extracted;
      $("imageBadiniResult").textContent = res.badini;
    } catch (err) {
      $("ocrExtractedText").textContent = `خەلەتی: ${err.message}`;
    } finally {
      laser.classList.remove("scanning");
    }
  });

  $("copyImageResultBtn")?.addEventListener("click", (e) => {
    copyWithSpark($("imageBadiniResult").textContent, e);
  });

  // 4. Chunked File Translation
  let loadedDocText = "";

  $("docFileInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    $("docFileName").textContent = file.name;
    const reader = new FileReader();
    reader.onload = () => {
      loadedDocText = String(reader.result || "");
      showToast(`فایلێ «${file.name}» هاتە خوێندن.`);
    };
    reader.readAsText(file);
  });

  $("translateFileBtn")?.addEventListener("click", async () => {
    if (!loadedDocText.trim()) {
      showToast("سەرەتا فایلەکێ دەقی یێ تژی نڤیسین هەلبژێرە.");
      return;
    }
    const chunkSize = 1400;
    const chunks = [];
    for (let i = 0; i < loadedDocText.length; i += chunkSize) {
      chunks.push(loadedDocText.slice(i, i + chunkSize));
    }

    const outBox = $("fileBadiniResult");
    outBox.textContent = "";
    const results = [];

    for (let idx = 0; idx < chunks.length; idx++) {
      const pct = Math.round((idx / chunks.length) * 100);
      $("fileProgressFill").style.width = `${pct}%`;
      $("fileProgressPercent").textContent = `${pct}%`;
      $("fileProgressStage").textContent = `قۆناغ: وەرگێڕانا بەشێ ${idx + 1} ژ ${chunks.length}`;

      const partTranslated = await window.ZamanzanAPI.translateToBadini(chunks[idx], "auto");
      results.push(partTranslated);
      outBox.textContent = results.join("\n\n");
    }

    $("fileProgressFill").style.width = "100%";
    $("fileProgressPercent").textContent = "100%";
    $("fileProgressStage").textContent = "قۆناغ: وەرگێڕانا فایلێ ب تەمامەت ب داوی هات!";
  });

  $("downloadFileResultBtn")?.addEventListener("click", () => {
    const content = $("fileBadiniResult").textContent.trim();
    if (!content) {
      showToast("هیچ دەقەکێ وەرگێڕایی بۆ داگرتنێ نینە.");
      return;
    }
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zamanzan-badini.txt";
    a.click();
    URL.revokeObjectURL(url);
  });

  $("copyFileResultBtn")?.addEventListener("click", (e) => {
    copyWithSpark($("fileBadiniResult").textContent, e);
  });

  // 5. Dictionary
  function renderDictionaryCards(items) {
    const grid = $("dictResultsGrid");
    if (!grid) return;
    grid.innerHTML = items
      .map(
        (it) => `
      <div class="dict-card tilt-card">
        <div class="dict-word-main">${it.word}</div>
        <div class="dict-word-sub">${it.translit || ""} • ${it.pos || ""}</div>
        <div class="dict-meaning">${it.meaning}</div>
        <div class="dict-example">${it.example || ""}</div>
      </div>
    `
      )
      .join("");
  }

  async function runDictSearch(q) {
    const query = (q || $("dictSearchInput").value || "").trim() || "زانست";
    $("dictSearchInput").value = query;
    const grid = $("dictResultsGrid");
    grid.innerHTML = `<div class="dict-card">لێگەڕین د فەرهەنگا بادینی دا...</div>`;
    const items = await window.ZamanzanAPI.lookupDictionary(query);
    renderDictionaryCards(items);
  }

  $("dictSearchBtn")?.addEventListener("click", () => runDictSearch());
  $("dictSearchInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runDictSearch();
  });
  document.querySelectorAll("[data-word]").forEach((chip) => {
    chip.addEventListener("click", () => runDictSearch(chip.dataset.word));
  });

  // Init
  refreshApiStatusUI();
  renderDictionaryCards((window.BADINI_DICTIONARY || []).slice(0, 6));
})();
