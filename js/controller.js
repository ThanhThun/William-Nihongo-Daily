/* =========================================================
   CONTROLLER LAYER — js/controller.js
   - RouterController: Chỉ chuyển trang khi người dùng nhập URL (#/app hoặc #/admin)
   - bindCustomDropdowns: Tương tác mở/đóng, tìm kiếm, click-outside & phím Esc
   - AppController & AdminController + Speech Synthesis (ja-JP) + BroadcastChannel
   ========================================================= */

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${type === "success" ? "is-success" : type === "warn" ? "is-warn" : ""}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    el.style.transition = "all 0.2s ease";
    setTimeout(() => el.remove(), 220);
  }, 2800);
}

function speakJapanese(text, rate = 1.0) {
  if (!("speechSynthesis" in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ja-JP";
    utter.rate = Number(rate) || 1.0;
    const voices = window.speechSynthesis.getVoices() || [];
    const jaVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ja"));
    if (jaVoice) utter.voice = jaVoice;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    console.warn("SpeechSynthesis error:", e);
  }
}

function bindCustomDropdowns(rootEl, onChangeMap = {}) {
  const closeAll = (exceptEl = null) => {
    rootEl.querySelectorAll(".nd-dropdown.is-open").forEach((dd) => {
      if (dd !== exceptEl) {
        dd.classList.remove("is-open");
        const trigger = dd.querySelector("[data-dd-trigger]");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
  };

  rootEl.querySelectorAll(".nd-dropdown").forEach((dd) => {
    const name = dd.dataset.dropdown;
    const trigger = dd.querySelector("[data-dd-trigger]");
    const searchInput = dd.querySelector("[data-dd-search]");

    if (trigger) {
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !dd.classList.contains("is-open");
        closeAll(dd);
        dd.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", String(willOpen));

        if (willOpen && searchInput) {
          searchInput.value = "";
          dd.querySelectorAll("[data-dd-option]").forEach((opt) => (opt.hidden = false));
          setTimeout(() => searchInput.focus(), 40);
        }
      });
    }

    if (searchInput) {
      searchInput.addEventListener("click", (e) => e.stopPropagation());
      searchInput.addEventListener("input", () => {
        const keyword = searchInput.value.trim().toLowerCase();
        dd.querySelectorAll("[data-dd-option]").forEach((opt) => {
          const text = opt.dataset.searchText || "";
          opt.hidden = keyword !== "" && !text.includes(keyword);
        });
      });
    }

    dd.querySelectorAll("[data-dd-option]").forEach((opt) => {
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        const value = opt.dataset.value;
        closeAll();
        if (typeof onChangeMap[name] === "function") {
          onChangeMap[name](value);
        }
      });
    });
  });

  if (!window.__ndDropdownGlobalBound) {
    document.addEventListener("click", () => {
      document.querySelectorAll(".nd-dropdown.is-open").forEach((dd) => {
        dd.classList.remove("is-open");
        const trigger = dd.querySelector("[data-dd-trigger]");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".nd-dropdown.is-open").forEach((dd) => {
          dd.classList.remove("is-open");
          const trigger = dd.querySelector("[data-dd-trigger]");
          if (trigger) trigger.setAttribute("aria-expanded", "false");
        });
      }
    });
    window.__ndDropdownGlobalBound = true;
  }
}

/* =========================================================
   APP CONTROLLER (#/app)
   ========================================================= */
class AppController {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.quizState = {
      score: 0,
      answered: 0,
      selectedId: null,
      currentQuestion: null
    };
    this.keyHandler = this.handleKeyDown.bind(this);
    this._dialogueToken = 0;
    this._dialogueTimer = null;
    this._isDialoguePlaying = false;
    this._dialogueMode = "idle";
    this._currentDialogueUtterance = null;
  }

  mount() {
    document.body.setAttribute("data-route", "app");
    this.ensureQuizQuestion();
    this.render();
    document.removeEventListener("keydown", this.keyHandler);
    document.addEventListener("keydown", this.keyHandler);
  }

  unmount() {
    if (this._isDialoguePlaying) this.stopDialoguePlayback();
    document.removeEventListener("keydown", this.keyHandler);
  }

  ensureQuizQuestion(forceNew = false) {
    const activeDay = this.model.getActiveDay({ includeHidden: false });
    const pool = activeDay ? (activeDay.cards || []).filter((c) => c.type !== "dialogue") : [];
    if (pool.length < 4) {
      this.quizState.currentQuestion = null;
      return;
    }
    if (!forceNew && this.quizState.currentQuestion && pool.some((c) => c.id === this.quizState.currentQuestion.target.id)) {
      return;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const target = shuffled[0];
    const options = shuffled.slice(0, 4).sort(() => Math.random() - 0.5);
    this.quizState.selectedId = null;
    this.quizState.currentQuestion = { target, options };
  }

  handleKeyDown(e) {
    if (document.body.getAttribute("data-route") !== "app") return;
    if (this.model.state.activeTab !== "flashcards") return;
    if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

    const activeDay = this.model.getActiveDay({ includeHidden: false });
    if (!activeDay || !activeDay.cards || !activeDay.cards.length) return;

    if (e.code === "Space") {
      e.preventDefault();
      this.model.state.isCardFlipped = !this.model.state.isCardFlipped;
      this.render();
    } else if (e.key === "ArrowRight") {
      this.stepCard(1);
    } else if (e.key === "ArrowLeft") {
      this.stepCard(-1);
    } else if (e.key.toLowerCase() === "r") {
      const card = this.getCurrentCard(activeDay);
      if (card) speakJapanese(card.front, 1.0);
    }
  }

  getCurrentCard(activeDay) {
    const filter = this.model.state.flashcardFilter || "all";
    const all = activeDay.cards || [];
    const list = filter === "all" ? all : all.filter((c) => c.type === filter);
    const final = list.length ? list : all;
    return final[this.model.state.flashcardIndex] || final[0] || null;
  }

  stepCard(delta) {
    const activeDay = this.model.getActiveDay({ includeHidden: false });
    if (!activeDay) return;
    const filter = this.model.state.flashcardFilter || "all";
    const all = activeDay.cards || [];
    const list = filter === "all" ? all : all.filter((c) => c.type === filter);
    const len = (list.length ? list : all).length;
    if (!len) return;
    this.model.state.flashcardIndex = (this.model.state.flashcardIndex + delta + len) % len;
    this.model.state.isCardFlipped = false;
    this.render();
  }

  render() {
    if (this._isDialoguePlaying) this.stopDialoguePlayback();
    this.ensureQuizQuestion(false);
    this.view.render(this.model, this.quizState);
    this.bindEvents();
  }

  bindEvents() {
    const root = this.view.root;

    bindCustomDropdowns(root, {
      "app-version": (versionId) => {
        this.model.setActiveVersion(versionId);
        this.quizState = { score: 0, answered: 0, selectedId: null, currentQuestion: null };
        this.render();
      },
      "app-day": (dayNumber) => {
        this.model.setActiveDay(Number(dayNumber));
        this.quizState = { score: 0, answered: 0, selectedId: null, currentQuestion: null };
        this.render();
      }
    });

    root.querySelectorAll("[data-app-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.setActiveTab(btn.dataset.appTab);
        this.render();
      });
    });

    root.querySelectorAll("[data-app-nav-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!btn.dataset.appNavDay) return;
        this.model.setActiveDay(Number(btn.dataset.appNavDay));
        this.quizState = { score: 0, answered: 0, selectedId: null, currentQuestion: null };
        this.render();
      });
    });

    root.querySelectorAll("[data-app-open-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.setActiveDay(Number(btn.dataset.appOpenDay));
        this.model.setActiveTab("flashcards");
        this.render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    root.querySelectorAll('[data-action="toggle-day-complete"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const done = this.model.toggleDayCompleted(btn.dataset.versionId, Number(btn.dataset.day));
        showToast(done ? "Đã đánh dấu hoàn thành bài học!" : "Đã bỏ đánh dấu hoàn thành.", "success");
        this.render();
      });
    });

    root.querySelectorAll("[data-fc-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.setFlashcardFilter(btn.dataset.fcFilter);
        this.render();
      });
    });

    root.querySelectorAll('[data-action="flip-card"]').forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-speak]")) return;
        this.model.state.isCardFlipped = !this.model.state.isCardFlipped;
        this.render();
      });
    });

    root.querySelectorAll('[data-action="fc-prev"]').forEach((btn) => {
      btn.addEventListener("click", () => this.stepCard(-1));
    });

    root.querySelectorAll('[data-action="fc-next"]').forEach((btn) => {
      btn.addEventListener("click", () => this.stepCard(1));
    });

    root.querySelectorAll('[data-action="toggle-mastered"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const state = this.model.toggleMasteredCard(btn.dataset.cardId);
        showToast(state ? "Đã lưu thẻ vào danh sách Đã thuộc!" : "Đã chuyển lại sang Đang ôn.", "success");
        this.render();
      });
    });

    root.querySelectorAll("[data-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        speakJapanese(btn.dataset.speak, btn.dataset.rate || 1.0);
      });
    });

    root.querySelectorAll("[data-speak-word]").forEach((span) => {
      span.addEventListener("click", () => speakJapanese(span.dataset.speakWord, 0.9));
    });

    const playFullBtn = root.querySelector('[data-action="play-full-dialogue"]');
    if (playFullBtn) {
      playFullBtn.addEventListener("click", () => this.playFullDialogue());
    }

    const stopDialogueBtn = root.querySelector('[data-action="stop-dialogue"]');
    if (stopDialogueBtn) {
      stopDialogueBtn.addEventListener("click", () => this.stopDialoguePlayback());
    }

    root.querySelectorAll('[data-action="play-dialogue-line"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this.playDialogueLine(Number(btn.dataset.lineIndex));
      });
    });

    root.querySelectorAll("[data-quiz-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.state.quizMode = btn.dataset.quizMode;
        this.ensureQuizQuestion(true);
        this.render();
      });
    });

    root.querySelectorAll("[data-quiz-answer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.quizState.selectedId) return;
        this.quizState.selectedId = btn.dataset.quizAnswer;
        this.quizState.answered += 1;
        if (this.quizState.selectedId === this.quizState.currentQuestion.target.id) {
          this.quizState.score += 1;
        }
        speakJapanese(this.quizState.currentQuestion.target.front, 1.0);
        this.render();
      });
    });

    const quizNext = root.querySelector('[data-action="quiz-next"]');
    if (quizNext) {
      quizNext.addEventListener("click", () => {
        this.ensureQuizQuestion(true);
        this.render();
      });
    }
  }

  setDialogueActiveLine(index) {
    const root = this.view.root;
    if (!root) return;
    root.querySelectorAll("[data-dialogue-index]").forEach((el) => {
      el.classList.remove("is-speaking");
    });
    if (index >= 0) {
      const target = root.querySelector(`[data-dialogue-index="${index}"]`);
      if (target) {
        target.classList.add("is-speaking");
        try {
          target.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } catch (e) {}
      }
    }
  }

  syncDialogueControls(isPlaying, mode = "idle") {
    this._isDialoguePlaying = isPlaying;
    this._dialogueMode = isPlaying ? mode : "idle";
    const root = this.view.root;
    if (!root) return;
    const playBtn = root.querySelector('[data-action="play-full-dialogue"]');
    const stopBtn = root.querySelector('[data-action="stop-dialogue"]');
    if (playBtn) {
      const isFull = isPlaying && mode === "full";
      playBtn.textContent = isFull ? "🔊 Đang phát..." : "▶ Phát cả đoạn hội thoại";
      playBtn.disabled = isFull;
    }
    if (stopBtn) {
      stopBtn.disabled = !isPlaying;
    }
  }

  _resetDialogueUiState() {
    this._dialogueToken += 1;
    if (this._dialogueTimer) {
      clearTimeout(this._dialogueTimer);
      this._dialogueTimer = null;
    }
    this._currentDialogueUtterance = null;
    this.setDialogueActiveLine(-1);
    this.syncDialogueControls(false, "idle");
  }

  stopDialoguePlayback() {
    this._resetDialogueUiState();
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  _speakDialogueUtterance(text, rate, token, onDone) {
    const cleanText = (text || "").trim();
    if (!("speechSynthesis" in window) || !cleanText) {
      if (token === this._dialogueToken && onDone) onDone();
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = "ja-JP";
      utter.rate = Number(rate) || 0.92;
      const voices = window.speechSynthesis.getVoices() || [];
      const jaVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ja"));
      if (jaVoice) utter.voice = jaVoice;

      this._currentDialogueUtterance = utter;

      utter.onend = () => {
        if (token !== this._dialogueToken) return;
        this._currentDialogueUtterance = null;
        if (onDone) onDone();
      };
      utter.onerror = () => {
        if (token !== this._dialogueToken) return;
        this._resetDialogueUiState();
      };

      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn("Dialogue SpeechSynthesis error:", e);
      if (token === this._dialogueToken) this._resetDialogueUiState();
    }
  }

  playDialogueLine(lineIndex) {
    const activeDay = this.model.getActiveDay({ includeHidden: false });
    if (!activeDay || !activeDay.dialogue || !Array.isArray(activeDay.dialogue.lines)) return;
    const line = activeDay.dialogue.lines[lineIndex];
    if (!line) return;

    this.stopDialoguePlayback();
    const token = this._dialogueToken;
    const cleanSpeech = (line.jp || "").replace(/\[\[|\]\]/g, "");

    this.syncDialogueControls(true, "line");
    this.setDialogueActiveLine(lineIndex);
    this._speakDialogueUtterance(cleanSpeech, 0.92, token, () => {
      if (token !== this._dialogueToken) return;
      this.setDialogueActiveLine(-1);
      this.syncDialogueControls(false, "idle");
    });
  }

  playFullDialogue() {
    const activeDay = this.model.getActiveDay({ includeHidden: false });
    if (!activeDay || !activeDay.dialogue || !Array.isArray(activeDay.dialogue.lines)) return;
    const lines = activeDay.dialogue.lines;
    if (!lines.length) return;

    this.stopDialoguePlayback();
    const token = this._dialogueToken;
    this.syncDialogueControls(true, "full");

    const speakStep = (idx) => {
      if (token !== this._dialogueToken) return;
      if (idx >= lines.length) {
        this.setDialogueActiveLine(-1);
        this.syncDialogueControls(false, "idle");
        return;
      }

      const cleanSpeech = (lines[idx].jp || "").replace(/\[\[|\]\]/g, "");
      this.setDialogueActiveLine(idx);

      this._speakDialogueUtterance(cleanSpeech, 0.92, token, () => {
        if (token !== this._dialogueToken) return;
        this._dialogueTimer = setTimeout(() => {
          this._dialogueTimer = null;
          speakStep(idx + 1);
        }, 320);
      });
    };

    speakStep(0);
  }
}

/* =========================================================
   ADMIN CONTROLLER (#/admin)
   ========================================================= */
class AdminController {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.importDraft = {
      workbook: null,
      sheetNames: [],
      selectedSheet: "",
      sheetUrl: "",
      saveMode: "new",
      title: "",
      description: "",
      sourceType: "",
      isMultiSheet: false,
      importStats: null,
      startHidden: true,
      previewDays: []
    };
  }

  mount() {
    document.body.setAttribute("data-route", "admin");
    this.render();
  }

  unmount() {}

  render() {
    this.view.render(this.model, this.importDraft);
    this.bindEvents();
  }

  exportVersionToXlsx(version) {
    if (!version) return;
    const rows = (version.days || []).map((d) => ({
      "Ngày": `Ngày ${d.day}`,
      "Tuần": d.week || "",
      "Nội dung học mới (35p)": d.topic || d.title || "",
      "Ôn bài cũ (25p)": d.review || "",
      "Thực hành & Bài tập (60p)": d.practice || "",
      "Video gợi ý (Tìm trên YouTube)": d.video || "",
      "Ghi chú & Mẹo nhớ": d.notes || "",
      "Trạng thái": d.completed ? "Đã học" : "Chưa học",
      "Hiển thị": d.hidden ? "Đang ẩn" : "Công khai"
    }));

    if (window.XLSX) {
      const ws = window.XLSX.utils.json_to_sheet(rows);
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "LoTrinh");
      const safeName = (version.title || "nihongo-curriculum").replace(/[^a-zA-Z0-9-_]+/g, "_");
      window.XLSX.writeFile(wb, `${safeName}.xlsx`);
      showToast(`Đã xuất file ${safeName}.xlsx`, "success");
    } else {
      // Fallback CSV export nếu mở offline hoàn toàn
      const headers = Object.keys(rows[0] || {});
      const csv = [
        headers.join(","),
        ...rows.map((r) => headers.map((h) => `"${String(r[h] || "").replace(/"/g, '""')}"`).join(","))
      ].join("\n");
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "nihongo-curriculum.csv";
      a.click();
      showToast("Đã xuất file .csv (chế độ offline)", "success");
    }
  }

  downloadTemplateXlsx() {
    const sample = [
      {
        "Ngày": "Ngày 1",
        "Tuần": "Tuần 1",
        "Nội dung học mới (35p)": "Hiragana: Hàng A (あ い う え お) & Hàng Ka (か き く け こ)",
        "Ôn bài cũ (25p)": "Làm quen 5 nguyên âm tiếng Nhật",
        "Thực hành & Bài tập (60p)": "Viết mỗi chữ 15 lần; ghép từ あい, あお, えき",
        "Video gợi ý (Tìm trên YouTube)": "Dũng Mori - Hiragana hàng A Ka",
        "Ghi chú & Mẹo nhớ": "Chú ý chữ う môi không chu tròn",
        "Trạng thái": "Chưa học"
      }
    ];
    if (window.XLSX) {
      const ws = window.XLSX.utils.json_to_sheet(sample);
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Mau_Lo_Trinh");
      window.XLSX.writeFile(wb, "nihongo-daily-template.xlsx");
      showToast("Đã tải file Excel mẫu (.xlsx)", "success");
    } else {
      showToast("Đang ngoại tuyến: vui lòng kết nối mạng để tải SheetJS tạo .xlsx", "warn");
    }
  }

  loadWorkbookSheet(sheetName) {
    if (!this.importDraft.workbook || !window.XLSX) return;
    const ws = this.importDraft.workbook.Sheets[sheetName];
    const rows = window.XLSX.utils.sheet_to_json(ws, { defval: "" });
    this.importDraft.selectedSheet = sheetName;
    this.importDraft.isMultiSheet = false;
    this.importDraft.sourceType = "xlsx-single";
    this.importDraft.previewDays = this.model.parseRowsToDays(rows, { autoGenCards: true });
    this.importDraft.importStats = this.model.computeImportStats(this.importDraft.previewDays);
    this.render();
  }

  async fetchGoogleSheet(url) {
    const sheetId = this.model.extractGoogleSheetId(url);
    if (!sheetId) {
      showToast("Đường dẫn Google Sheets không hợp lệ!", "warn");
      return;
    }
    this.importDraft.sheetUrl = url;
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
    try {
      const res = await fetch(csvUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const csvText = await res.text();
      const rawRows = this.model.parseDelimitedText(csvText);
      const days = this.model.parseRowsToDays(rawRows, { autoGenCards: true });
      if (!days.length) {
        showToast("Không nhận diện được cột bài học từ Google Sheet.", "warn");
        return;
      }
      this.importDraft.previewDays = days;
      this.importDraft.isMultiSheet = false;
      this.importDraft.sourceType = "gsheet";
      this.importDraft.description = "";
      this.importDraft.importStats = this.model.computeImportStats(days);
      this.importDraft.title = `30 ngày ver${this.model.state.versions.length + 1}`;
      showToast(`Đã tải ${days.length} ngày từ Google Sheets!`, "success");
      this.render();
    } catch (err) {
      showToast("Không kéo trực tiếp được (CORS/quyền xem). Hãy tải .xlsx hoặc dùng Dán nhanh bên dưới.", "warn");
    }
  }

  bindEvents() {
    const root = this.view.root;

    bindCustomDropdowns(root, {
      "admin-version": (versionId) => {
        this.model.setAdminVersion(versionId);
        this.render();
      },
      "admin-studio-day": (dayNum) => {
        this.model.state.adminStudioDay = Number(dayNum);
        this.render();
      },
      "import-mode": (mode) => {
        this.importDraft.saveMode = mode;
        this.render();
      },
      "import-sheet": (sheetName) => {
        this.loadWorkbookSheet(sheetName);
      },
      "new-card-type": (cardType) => {
        this.model.state._draftCardType = cardType;
        this.render();
      }
    });

    root.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.setAdminTab(btn.dataset.adminTab);
        this.render();
      });
    });

    root.querySelectorAll("[data-admin-day-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.state.adminDayFilter = btn.dataset.adminDayFilter;
        this.render();
      });
    });

    // Version Visibility Toggle
    root.querySelectorAll('[data-action="toggle-version-visibility"]').forEach((input) => {
      input.addEventListener("change", () => {
        const isHidden = this.model.toggleVersionHidden(input.dataset.versionId);
        showToast(isHidden ? "Đã tạm ẩn giáo trình khỏi trang học viên." : "Đã công khai giáo trình cho học viên!", "success");
        this.render();
      });
    });

    // Day Visibility Toggle
    root.querySelectorAll('[data-action="toggle-day-visibility"]').forEach((input) => {
      input.addEventListener("change", () => {
        const isHidden = this.model.toggleDayHidden(input.dataset.versionId, Number(input.dataset.day));
        showToast(
          isHidden
            ? `Đã tạm ẩn Ngày ${input.dataset.day} khỏi học viên.`
            : `Đã mở hiển thị Ngày ${input.dataset.day}.`,
          "success"
        );
        this.render();
      });
    });

    root.querySelectorAll('[data-action="hide-incomplete-days"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const count = this.model.hideIncompleteDays(btn.dataset.versionId);
        showToast(`Đã tạm ẩn ${count} bài học chưa hoàn thành!`, "success");
        this.render();
      });
    });

    root.querySelectorAll('[data-action="show-all-days"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.showAllDays(btn.dataset.versionId);
        showToast("Đã hiện lại toàn bộ bài học trong giáo trình.", "success");
        this.render();
      });
    });

    root.querySelectorAll('[data-action="hide-all-days"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.hideAllDays(btn.dataset.versionId);
        showToast("Đã ẩn toàn bộ bài học trong giáo trình.", "warn");
        this.render();
      });
    });

    root.querySelectorAll('[data-action="select-version"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.setAdminVersion(btn.dataset.versionId);
        this.render();
      });
    });

    root.querySelectorAll('[data-action="create-version"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const title = prompt("Nhập tên giáo trình mới (VD: 30 ngày ver3):", `30 ngày ver${this.model.state.versions.length + 1}`);
        if (!title) return;
        this.model.createVersion(title, { hidden: true });
        showToast(`Đã tạo giáo trình "${title}" ở chế độ Đang ẩn (Nháp).`, "success");
        this.render();
      });
    });

    root.querySelectorAll('[data-action="rename-version"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = this.model.getVersions({ includeHidden: true }).find((v) => v.id === btn.dataset.versionId);
        if (!target) return;
        const nextTitle = prompt("Đổi tên giáo trình:", target.title);
        if (!nextTitle) return;
        this.model.renameVersion(target.id, nextTitle);
        showToast("Đã cập nhật tên giáo trình.", "success");
        this.render();
      });
    });

    root.querySelectorAll('[data-action="duplicate-version"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const copy = this.model.duplicateVersion(btn.dataset.versionId);
        if (copy) showToast(`Đã nhân bản thành "${copy.title}" (Đang ẩn).`, "success");
        this.render();
      });
    });

    root.querySelectorAll('[data-action="export-xlsx"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = this.model.getVersions({ includeHidden: true }).find((v) => v.id === btn.dataset.versionId);
        this.exportVersionToXlsx(target);
      });
    });

    root.querySelectorAll('[data-action="delete-version"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!confirm("Bạn chắc chắn muốn xóa giáo trình này?")) return;
        if (this.model.deleteVersion(btn.dataset.versionId)) {
          showToast("Đã xóa giáo trình.", "warn");
          this.render();
        }
      });
    });

    root.querySelectorAll('[data-action="open-in-studio"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        this.model.state.adminStudioDay = Number(btn.dataset.day);
        this.model.setAdminTab("studio");
        this.render();
      });
    });

    // Import Hub events
    const tplBtn = root.querySelector('[data-action="download-template-xlsx"]');
    if (tplBtn) tplBtn.addEventListener("click", () => this.downloadTemplateXlsx());

    const fileInput = root.querySelector("#excelFileInput");
    if (fileInput) {
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const lowerName = file.name.toLowerCase();
        const reader = new FileReader();
        if (lowerName.endsWith(".json")) {
          reader.onload = (ev) => {
            try {
              const res = this.model.parseJsonCurriculum(ev.target.result);
              this.importDraft.workbook = null;
              this.importDraft.sheetNames = [];
              this.importDraft.selectedSheet = "";
              this.importDraft.isMultiSheet = false;
              this.importDraft.sourceType = "json";
              this.importDraft.previewDays = res.days;
              this.importDraft.importStats = res.stats;
              this.importDraft.title = res.title || file.name.replace(/\.json$/i, "");
              this.importDraft.description = res.description || "Nhập từ tệp JSON trọn bộ";
              showToast(
                `Đã đọc JSON: ${res.stats.days} ngày, ${res.stats.cards} thẻ, ${res.stats.dialogues} hội thoại!`,
                "success"
              );
              this.render();
            } catch (err) {
              showToast(err && err.message ? err.message : "Không thể đọc tệp JSON.", "warn");
            }
          };
          reader.readAsText(file, "UTF-8");
        } else if (lowerName.endsWith(".csv")) {
          reader.onload = (ev) => {
            const rows = this.model.parseDelimitedText(ev.target.result);
            this.importDraft.workbook = null;
            this.importDraft.sheetNames = [];
            this.importDraft.selectedSheet = "";
            this.importDraft.isMultiSheet = false;
            this.importDraft.sourceType = "csv";
            this.importDraft.description = "";
            this.importDraft.previewDays = this.model.parseRowsToDays(rows, { autoGenCards: true });
            this.importDraft.importStats = this.model.computeImportStats(this.importDraft.previewDays);
            this.importDraft.title = file.name.replace(/\.csv$/i, "");
            showToast(`Đã đọc ${this.importDraft.previewDays.length} ngày từ file CSV.`, "success");
            this.render();
          };
          reader.readAsText(file, "UTF-8");
        } else if (window.XLSX) {
          reader.onload = (ev) => {
            try {
              const wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: "array" });
              this.importDraft.workbook = wb;
              this.importDraft.sheetNames = wb.SheetNames || [];
              this.importDraft.title = file.name.replace(/\.(xlsx|xls)$/i, "");
              const multi = this.model.parseMultiSheetWorkbook(wb, (ws) =>
                window.XLSX.utils.sheet_to_json(ws, { defval: "" })
              );
              if (multi.isMultiSheet) {
                this.importDraft.isMultiSheet = true;
                this.importDraft.sourceType = "xlsx-3sheet";
                this.importDraft.selectedSheet = "";
                this.importDraft.description = "Nhập từ tệp Excel 3 sheet (LoTrinh + Flashcards + HoiThoai)";
                this.importDraft.previewDays = multi.days;
                this.importDraft.importStats = multi.stats;
                showToast(
                  `Đã đọc Excel 3 sheet: ${multi.stats.days} ngày, ${multi.stats.cards} thẻ, ${multi.stats.dialogues} hội thoại!`,
                  "success"
                );
                this.render();
              } else if (wb.SheetNames.length) {
                this.importDraft.description = "";
                this.loadWorkbookSheet(wb.SheetNames[0]);
                showToast(`Đã đọc file Excel (${this.importDraft.previewDays.length} ngày).`, "success");
              }
            } catch (err) {
              showToast("Không thể đọc tệp Excel. Vui lòng kiểm tra lại định dạng tệp.", "warn");
            }
          };
          reader.readAsArrayBuffer(file);
        } else {
          showToast("Chưa nạp được thư viện SheetJS. Vui lòng dùng file .json / .csv hoặc kết nối mạng.", "warn");
        }
      });
    }

    const fillDefaultBtn = root.querySelector('[data-action="fill-default-gsheet"]');
    if (fillDefaultBtn) {
      fillDefaultBtn.addEventListener("click", () => {
        const inp = root.querySelector("#gsheetUrlInput");
        if (inp) inp.value = DEFAULT_SHEET_URL;
        this.importDraft.sheetUrl = DEFAULT_SHEET_URL;
      });
    }

    const fetchSheetBtn = root.querySelector('[data-action="fetch-gsheet"]');
    if (fetchSheetBtn) {
      fetchSheetBtn.addEventListener("click", () => {
        const inp = root.querySelector("#gsheetUrlInput");
        this.fetchGoogleSheet(inp ? inp.value.trim() : "");
      });
    }

    const parsePasteBtn = root.querySelector('[data-action="parse-quick-paste"]');
    if (parsePasteBtn) {
      parsePasteBtn.addEventListener("click", () => {
        const ta = root.querySelector("#quickPasteInput");
        const raw = ta ? ta.value : "";
        const rows = this.model.parseDelimitedText(raw);
        const days = this.model.parseRowsToDays(rows, { autoGenCards: true });
        if (!days.length) {
          showToast("Chưa nhận diện được dữ liệu bảng hợp lệ.", "warn");
          return;
        }
        this.importDraft.previewDays = days;
        this.importDraft.isMultiSheet = false;
        this.importDraft.sourceType = "paste";
        this.importDraft.description = "";
        this.importDraft.importStats = this.model.computeImportStats(days);
        this.importDraft.title = `30 ngày ver${this.model.state.versions.length + 1}`;
        showToast(`Đã phân tích ${days.length} ngày từ dữ liệu dán!`, "success");
        this.render();
      });
    }

    const commitImportBtn = root.querySelector('[data-action="commit-import"]');
    if (commitImportBtn) {
      commitImportBtn.addEventListener("click", () => {
        const titleInput = root.querySelector("#importTitleInput");
        const hiddenToggle = root.querySelector("#importStartHiddenToggle");
        const saved = this.model.commitImportedDays({
          days: this.importDraft.previewDays,
          mode: this.importDraft.saveMode,
          title: titleInput ? titleInput.value : this.importDraft.title,
          description: this.importDraft.description,
          sourceUrl: this.importDraft.sheetUrl,
          startHidden: hiddenToggle ? hiddenToggle.checked : true
        });
        if (saved) {
          this.importDraft.previewDays = [];
          this.importDraft.isMultiSheet = false;
          this.importDraft.sourceType = "";
          this.importDraft.importStats = null;
          this.importDraft.description = "";
          showToast(`Đã lưu lộ trình "${saved.title}" thành công!`, "success");
          this.model.setAdminTab("visibility");
          this.render();
        }
      });
    }

    const clearPreviewBtn = root.querySelector('[data-action="clear-import-preview"]');
    if (clearPreviewBtn) {
      clearPreviewBtn.addEventListener("click", () => {
        this.importDraft.previewDays = [];
        this.importDraft.isMultiSheet = false;
        this.importDraft.sourceType = "";
        this.importDraft.importStats = null;
        this.importDraft.description = "";
        this.render();
      });
    }

    // Studio Tab events
    const addDayBtn = root.querySelector('[data-action="add-new-day"]');
    if (addDayBtn) {
      addDayBtn.addEventListener("click", () => {
        const activeVersion = this.model.getActiveVersion({ includeHidden: true });
        if (!activeVersion) return;
        const d = this.model.addDayToVersion(activeVersion.id, { hidden: true });
        if (d) showToast(`Đã thêm Ngày ${d.day} (đang tạm ẩn).`, "success");
        this.render();
      });
    }

    const autoGenBtn = root.querySelector('[data-action="autogen-day-cards"]');
    if (autoGenBtn) {
      autoGenBtn.addEventListener("click", () => {
        const activeVersion = this.model.getActiveVersion({ includeHidden: true });
        if (!activeVersion) return;
        const added = this.model.autoGenerateStarterCardsForDay(activeVersion.id, this.model.state.adminStudioDay);
        showToast(added ? `Đã tự động trích xuất ${added} thẻ mẫu!` : "Không tìm thấy thêm từ tiếng Nhật mới trong ghi chú.", added ? "success" : "warn");
        this.render();
      });
    }

    const saveMetaBtn = root.querySelector('[data-action="save-day-meta"]');
    if (saveMetaBtn) {
      saveMetaBtn.addEventListener("click", () => {
        const activeVersion = this.model.getActiveVersion({ includeHidden: true });
        if (!activeVersion) return;
        const topic = (root.querySelector("#studioTopicInput") || {}).value || "";
        const week = (root.querySelector("#studioWeekInput") || {}).value || "";
        const review = (root.querySelector("#studioReviewInput") || {}).value || "";
        const practice = (root.querySelector("#studioPracticeInput") || {}).value || "";
        const notes = (root.querySelector("#studioNotesInput") || {}).value || "";
        const isVisible = (root.querySelector("#studioVisibleToggle") || {}).checked;

        this.model.updateDayMeta(activeVersion.id, this.model.state.adminStudioDay, {
          title: topic,
          topic,
          week,
          review,
          practice,
          notes,
          hidden: !isVisible
        });
        showToast("Đã lưu thông tin bài học & đồng bộ!", "success");
        this.render();
      });
    }

    const addCardBtn = root.querySelector('[data-action="add-card"]');
    if (addCardBtn) {
      addCardBtn.addEventListener("click", () => {
        const activeVersion = this.model.getActiveVersion({ includeHidden: true });
        if (!activeVersion) return;
        const front = (root.querySelector("#newCardFront") || {}).value || "";
        const romaji = (root.querySelector("#newCardRomaji") || {}).value || "";
        const vi = (root.querySelector("#newCardVi") || {}).value || "";
        const en = (root.querySelector("#newCardEn") || {}).value || "";
        const hint = (root.querySelector("#newCardHint") || {}).value || "";
        if (!front.trim() || !vi.trim()) {
          showToast("Vui lòng nhập ít nhất Mặt trước tiếng Nhật và Nghĩa tiếng Việt.", "warn");
          return;
        }
        this.model.addCardToDay(activeVersion.id, this.model.state.adminStudioDay, {
          type: this.model.state._draftCardType || "vocab",
          front,
          romaji,
          vi,
          en,
          hint
        });
        showToast("Đã thêm flashcard mới!", "success");
        this.render();
      });
    }

    root.querySelectorAll('[data-action="delete-card"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const activeVersion = this.model.getActiveVersion({ includeHidden: true });
        if (!activeVersion) return;
        this.model.deleteCardFromDay(activeVersion.id, this.model.state.adminStudioDay, btn.dataset.cardId);
        showToast("Đã xóa flashcard.", "warn");
        this.render();
      });
    });
  }
}

/* =========================================================
   ROUTER CONTROLLER — URL HASH ONLY (#/app & #/admin)
   ========================================================= */
class RouterController {
  constructor(model, appController, adminController) {
    this.model = model;
    this.appController = appController;
    this.adminController = adminController;
    this.currentRoute = null;
  }

  resolveRoute() {
    const hash = (window.location.hash || "").toLowerCase();
    if (hash === "#/admin" || hash.startsWith("#/admin/")) return "admin";
    if (!hash || hash === "#" || hash === "#/") {
      try {
        window.history.replaceState(null, "", "#/app");
      } catch (e) {
        window.location.hash = "#/app";
      }
    }
    return "app";
  }

  renderCurrentRoute() {
    const route = this.resolveRoute();
    if (this.currentRoute === "app" && route !== "app") this.appController.unmount();
    if (this.currentRoute === "admin" && route !== "admin") this.adminController.unmount();

    this.currentRoute = route;
    if (route === "admin") {
      this.adminController.mount();
    } else {
      this.appController.mount();
    }
  }

  init() {
    window.addEventListener("hashchange", () => this.renderCurrentRoute());

    // Đồng bộ thời gian thực giữa tab #/admin và tab #/app
    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel(this.model.CHANNEL_NAME);
      ch.onmessage = (ev) => {
        if (ev.data && ev.data.type === "DATA_UPDATED") {
          this.model.reloadFromStorage();
          this.renderCurrentRoute();
        }
      };
    }

    window.addEventListener("storage", (ev) => {
      if (ev.key === this.model.STORAGE_KEY) {
        this.model.reloadFromStorage();
        this.renderCurrentRoute();
      }
    });

    this.renderCurrentRoute();
  }
}
