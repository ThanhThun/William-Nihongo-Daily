/* =========================================================
   VIEW LAYER — js/view.js
   - Component Custom Dropdown (nd-dropdown) dùng chung cho cả #/app và #/admin
   - AppView (#/app): Giao diện học viên Washi & Indigo (ẨN HOÀN TOÀN nút sang Admin)
   - AdminView (#/admin): Giao diện quản trị Dark Studio (ẨN HOÀN TOÀN nút sang App)
   ========================================================= */

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatHighlightedJp(rawText = "") {
  return escapeHtml(rawText).replace(
    /\[\[([^\]]+)\]\]/g,
    '<span class="hl-word" data-speak-word="$1" title="Bấm để nghe từ trọng tâm">$1</span>'
  );
}

/**
 * Custom Dropdown dùng chung (thay thế hoàn toàn thẻ <select>)
 */
function renderCustomDropdown({
  id,
  name,
  label = "",
  items = [],
  selectedValue = "",
  searchable = false,
  fullWidth = false,
  alignRight = false,
  placeholder = "Chọn mục..."
}) {
  const selected =
    items.find((item) => String(item.value) === String(selectedValue)) || items[0] || null;
  const triggerTitle = selected ? selected.title : placeholder;
  const triggerMeta =
    selected && selected.meta
      ? `<span class="nd-dd-trigger-meta">${escapeHtml(selected.meta)}</span>`
      : "";

  const optionsHtml = items.length
    ? items
        .map((item) => {
          const isActive = selected && String(item.value) === String(selected.value);
          return `
            <button
              type="button"
              class="nd-dd-option ${isActive ? "is-selected" : ""} ${item.muted ? "is-muted" : ""}"
              role="option"
              aria-selected="${isActive ? "true" : "false"}"
              data-dd-option
              data-value="${escapeHtml(item.value)}"
              data-search-text="${escapeHtml(`${item.title} ${item.meta || ""}`).toLowerCase()}"
            >
              <div class="nd-dd-option-main">
                <span class="nd-dd-option-title">${escapeHtml(item.title)}</span>
                ${item.meta ? `<span class="nd-dd-option-meta">${escapeHtml(item.meta)}</span>` : ""}
              </div>
              <div class="nd-dd-option-right">
                ${
                  item.badge
                    ? `<span class="nd-dd-badge ${item.badgeType || ""}">${escapeHtml(item.badge)}</span>`
                    : ""
                }
                ${
                  isActive
                    ? `<svg class="nd-dd-check" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                         <path d="M4.5 10.5L8.2 14.2L15.5 6.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                       </svg>`
                    : ""
                }
              </div>
            </button>
          `;
        })
        .join("")
    : `<div class="nd-dd-empty">Không có mục nào khả dụng</div>`;

  return `
    <div
      class="nd-dropdown ${fullWidth ? "is-full" : ""} ${alignRight ? "align-right" : ""}"
      id="${escapeHtml(id)}"
      data-dropdown="${escapeHtml(name)}"
    >
      ${label ? `<span class="nd-dd-label">${escapeHtml(label)}</span>` : ""}
      <button
        type="button"
        class="nd-dd-trigger"
        aria-haspopup="listbox"
        aria-expanded="false"
        data-dd-trigger
      >
        <div class="nd-dd-trigger-content">
          <span class="nd-dd-trigger-title">${escapeHtml(triggerTitle)}</span>
          ${triggerMeta}
        </div>
        <svg class="nd-dd-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M5.5 7.5L10 12L14.5 7.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>

      <div class="nd-dd-menu" role="listbox" tabindex="-1">
        ${
          searchable
            ? `<div class="nd-dd-search-wrap">
                 <input type="text" class="nd-dd-search" placeholder="Tìm nhanh bài học..." data-dd-search autocomplete="off" />
               </div>`
            : ""
        }
        <div class="nd-dd-list">
          ${optionsHtml}
        </div>
      </div>
    </div>
  `;
}

/* =========================================================
   APP VIEW (#/app — TRANG HỌC VIÊN)
   ========================================================= */
class AppView {
  constructor(rootEl) {
    this.root = rootEl;
  }

  renderHeader(model) {
    const visibleVersions = model.getVersions({ includeHidden: false });
    const activeVersion = model.getActiveVersion({ includeHidden: false });

    const versionDropdown = renderCustomDropdown({
      id: "appVersionDropdown",
      name: "app-version",
      label: "Giáo trình",
      alignRight: true,
      selectedValue: activeVersion ? activeVersion.id : "",
      placeholder: "Chưa có giáo trình mở",
      items: visibleVersions.map((v) => {
        const openDays = model.getDays(v, { includeHidden: false }).length;
        return {
          value: v.id,
          title: v.title,
          meta: `${openDays} bài học đang mở`,
          badge: `${openDays} bài`
        };
      })
    });

    return `
      <header class="app-header">
        <div class="brand-block">
          <span class="brand-kamon">日</span>
          <div>
            <h1 class="brand-title">Nihongo Daily</h1>
            <p class="brand-subtitle">Lộ trình học tiếng Nhật • Chữ cái, Từ vựng & Hội thoại thực tế</p>
          </div>
        </div>

        <div class="header-controls">
          ${versionDropdown}
          <!-- Không hiển thị nút chuyển sang trang quản trị -->
        </div>
      </header>
    `;
  }

  renderEmptyHiddenState(message) {
    return `
      <section class="empty-hidden-state">
        <div class="empty-hidden-icon">閉</div>
        <h2>Nội dung đang được biên soạn</h2>
        <p style="color: var(--ink-muted); max-width: 460px; margin: 8px auto 0; line-height: 1.55;">
          ${escapeHtml(message)}
        </p>
      </section>
    `;
  }

  renderDaySelectorBar(model, activeVersion, activeDay) {
    const visibleDays = model.getDays(activeVersion, { includeHidden: false });
    const currentIdx = visibleDays.findIndex((d) => Number(d.day) === Number(activeDay.day));
    const prevDay = currentIdx > 0 ? visibleDays[currentIdx - 1] : null;
    const nextDay = currentIdx < visibleDays.length - 1 ? visibleDays[currentIdx + 1] : null;

    const dayDropdown = renderCustomDropdown({
      id: "appDayDropdown",
      name: "app-day",
      label: "Chọn bài học",
      fullWidth: true,
      searchable: visibleDays.length > 6,
      selectedValue: activeDay.day,
      items: visibleDays.map((d) => ({
        value: d.day,
        title: `Ngày ${d.day}: ${d.title || d.topic}`,
        meta: `${(d.cards || []).length} thẻ${d.week ? ` • ${d.week}` : ""}`,
        badge: d.completed ? "Đã xong" : d.cards && d.cards.length ? `${d.cards.length} thẻ` : "Lý thuyết",
        badgeType: d.completed ? "is-success" : d.cards && d.cards.length ? "" : "is-warn"
      }))
    });

    return `
      <div class="lesson-control-bar">
        <div class="lesson-picker-wrap">
          ${dayDropdown}
        </div>
        <div class="lesson-nav-btns">
          <button type="button" class="btn btn-outline btn-sm" data-app-nav-day="${prevDay ? prevDay.day : ""}" ${prevDay ? "" : "disabled"}>
            ← Bài trước
          </button>
          <button type="button" class="btn btn-outline btn-sm" data-app-nav-day="${nextDay ? nextDay.day : ""}" ${nextDay ? "" : "disabled"}>
            Bài sau →
          </button>
          <button
            type="button"
            class="btn btn-sm ${activeDay.completed ? "btn-success-soft" : "btn-primary"}"
            data-action="toggle-day-complete"
            data-version-id="${escapeHtml(activeVersion.id)}"
            data-day="${activeDay.day}"
          >
            ${activeDay.completed ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành"}
          </button>
        </div>
      </div>
    `;
  }

  renderDayGuideBanner(activeDay) {
    return `
      <section class="day-guide-banner">
        <div class="day-guide-head">
          <div>
            <span class="day-pill">Ngày ${activeDay.day} • ${escapeHtml(activeDay.week || "Lộ trình")}</span>
            <h2 class="day-guide-title">${escapeHtml(activeDay.topic || activeDay.title)}</h2>
          </div>
        </div>
        <div class="day-guide-grid">
          ${
            activeDay.review
              ? `<div class="guide-chip"><strong>Ôn bài cũ (25p)</strong>${escapeHtml(activeDay.review)}</div>`
              : ""
          }
          ${
            activeDay.practice
              ? `<div class="guide-chip"><strong>Thực hành & Bài tập (60p)</strong>${escapeHtml(activeDay.practice)}</div>`
              : ""
          }
          ${
            activeDay.notes
              ? `<div class="guide-chip"><strong>Ghi chú & Mẹo nhớ</strong>${escapeHtml(activeDay.notes)}</div>`
              : ""
          }
          ${
            activeDay.video
              ? `<div class="guide-chip"><strong>Video gợi ý</strong>${escapeHtml(activeDay.video)}</div>`
              : ""
          }
        </div>
      </section>
    `;
  }

  renderFlashcardsTab(model, activeDay) {
    const allCards = activeDay.cards || [];
    if (!allCards.length) {
      return `
        <div class="empty-hidden-state">
          <div class="empty-hidden-icon">文</div>
          <h3>Ngày ${activeDay.day} chưa có bộ thẻ Flashcard</h3>
          <p style="color: var(--ink-muted); max-width: 460px; margin: 8px auto 0;">
            Bạn có thể xem hướng dẫn tự học phía trên hoặc chuyển sang tab <strong>Lộ trình</strong> để chọn các ngày đã hoàn thiện bộ thẻ.
          </p>
        </div>
      `;
    }

    const filter = model.state.flashcardFilter || "all";
    const filtered =
      filter === "all" ? allCards : allCards.filter((c) => c.type === filter);
    const list = filtered.length ? filtered : allCards;
    const safeIdx = Math.min(Math.max(model.state.flashcardIndex || 0, 0), list.length - 1);
    model.state.flashcardIndex = safeIdx;
    const card = list[safeIdx];
    const mastered = model.isCardMastered(card.id);
    const masteredCount = allCards.filter((c) => model.isCardMastered(c.id)).length;
    const pct = Math.round((masteredCount / allCards.length) * 100);

    const typeLabel =
      card.type === "kana"
        ? "Chữ cái Kana"
        : card.type === "dialogue"
        ? "Câu hội thoại thực tế"
        : "Từ vựng ứng dụng";
    const isLong = (card.front || "").length > 5;

    return `
      <div class="fc-toolbar">
        <div class="fc-filter-pills">
          <button type="button" class="filter-pill ${filter === "all" ? "is-active" : ""}" data-fc-filter="all">
            Tất cả (${allCards.length})
          </button>
          <button type="button" class="filter-pill ${filter === "kana" ? "is-active" : ""}" data-fc-filter="kana">
            Chữ cái (${allCards.filter((c) => c.type === "kana").length})
          </button>
          <button type="button" class="filter-pill ${filter === "vocab" ? "is-active" : ""}" data-fc-filter="vocab">
            Từ vựng (${allCards.filter((c) => c.type === "vocab").length})
          </button>
          <button type="button" class="filter-pill ${filter === "dialogue" ? "is-active" : ""}" data-fc-filter="dialogue">
            Hội thoại (${allCards.filter((c) => c.type === "dialogue").length})
          </button>
        </div>
        <div style="font-size: 13px; font-weight: 700; color: var(--indigo);">
          Đã thuộc: ${masteredCount}/${allCards.length} (${pct}%)
        </div>
      </div>

      <div class="fc-stage">
        <div class="fc-card ${model.state.isCardFlipped ? "is-flipped" : ""}" data-action="flip-card">
          <div class="fc-face fc-face-front">
            <div class="fc-meta-row">
              <span class="fc-type-tag type-${escapeHtml(card.type)}">${typeLabel}</span>
              <span style="font-size: 12.5px; font-weight: 700; color: var(--ink-muted);">
                Thẻ ${safeIdx + 1} / ${list.length}
              </span>
            </div>

            <div class="fc-center">
              <div class="fc-jp-main ${isLong ? "is-long" : ""}">${escapeHtml(card.front)}</div>
              <div class="fc-sub-context">Nhấn vào thẻ hoặc phím Space để lật xem nghĩa Việt – Anh</div>
            </div>

            <div class="fc-audio-row">
              <button type="button" class="btn btn-outline btn-sm" data-speak="${escapeHtml(card.front)}" data-rate="1">
                🔊 Đọc chuẩn (1.0x)
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-speak="${escapeHtml(card.front)}" data-rate="0.72">
                🐢 Đọc chậm (0.7x)
              </button>
            </div>
          </div>

          <div class="fc-face fc-face-back">
            <div class="fc-meta-row">
              <span class="fc-type-tag type-${escapeHtml(card.type)}">${typeLabel}</span>
              <span style="font-size: 12.5px; font-weight: 700; color: ${mastered ? "var(--matcha)" : "var(--ink-muted)"};">
                ${mastered ? "✓ Đã thuộc" : "Đang ôn luyện"}
              </span>
            </div>

            <div class="fc-center">
              <div class="fc-romaji">${escapeHtml(card.romaji || card.front)}</div>
              <div class="fc-meaning-vi">${escapeHtml(card.vi)}</div>
              ${card.en ? `<div class="fc-meaning-en">EN: ${escapeHtml(card.en)}</div>` : ""}
              ${card.hint ? `<div class="fc-hint-box"><strong>Mẹo nhớ:</strong> ${escapeHtml(card.hint)}</div>` : ""}
            </div>

            <div class="fc-audio-row">
              <button type="button" class="btn btn-outline btn-sm" data-speak="${escapeHtml(card.front)}" data-rate="1">
                🔊 Nghe lại
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="fc-controls">
        <button type="button" class="btn btn-outline" data-action="fc-prev">← Thẻ trước</button>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" data-action="flip-card">↻ Lật thẻ</button>
          <button
            type="button"
            class="btn ${mastered ? "btn-success-soft" : "btn-primary"}"
            data-action="toggle-mastered"
            data-card-id="${escapeHtml(card.id)}"
          >
            ${mastered ? "✓ Đã thuộc thẻ này" : "Đánh dấu Đã thuộc"}
          </button>
        </div>
        <button type="button" class="btn btn-outline" data-action="fc-next">Thẻ tiếp →</button>
      </div>

      <div class="fc-progress-bar">
        <div class="fc-progress-fill" style="width: ${pct}%;"></div>
      </div>
      <div class="fc-shortcuts">Phím tắt: Space (Lật thẻ) • ← / → (Chuyển thẻ) • R (Đọc phát âm)</div>
    `;
  }

  renderDialogueTab(activeDay) {
    const dlg = activeDay.dialogue;
    if (!dlg || !Array.isArray(dlg.lines) || !dlg.lines.length) {
      return `
        <div class="empty-hidden-state">
          <div class="empty-hidden-icon">話</div>
          <h3>Ngày ${activeDay.day} chưa có đoạn hội thoại thực tế</h3>
          <p style="color: var(--ink-muted); max-width: 460px; margin: 8px auto 0;">
            Các bài có hội thoại mẫu bản xứ chuẩn văn hóa Nhật hiện đã sẵn sàng ở <strong>Ngày 1, Ngày 2, Ngày 3</strong>.
          </p>
        </div>
      `;
    }

    const linesHtml = dlg.lines
      .map((line, i) => {
        return `
          <div class="chat-bubble ${line.speaker === "B" ? "speaker-b" : ""}" data-dialogue-index="${i}">
            <div class="speaker-avatar">${escapeHtml(line.speaker)}</div>
            <div class="chat-content">
              <div class="chat-jp-row">
                <div class="chat-jp">${formatHighlightedJp(line.jp)}</div>
                <span class="chat-speaking-tag" aria-live="polite">🔊 Đang đọc</span>
              </div>
              <div class="chat-romaji">${escapeHtml(line.romaji)}</div>
              <div class="chat-vi">${escapeHtml(line.vi)}</div>
              ${line.en ? `<div class="chat-en">${escapeHtml(line.en)}</div>` : ""}
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-action="play-dialogue-line" data-line-index="${i}" title="Nghe câu thoại">
              🔊
            </button>
          </div>
        `;
      })
      .join("");

    const recycledHtml =
      dlg.recycled && dlg.recycled.length
        ? `<div class="recycled-chips">
             <span style="font-size:12px; font-weight:700; color:var(--ink-muted); align-self:center;">Ôn tập từ ngày trước:</span>
             ${dlg.recycled.map((w) => `<span class="recycled-chip">↻ ${escapeHtml(w)}</span>`).join("")}
           </div>`
        : "";

    const culturalHtml =
      dlg.culturalNotes && dlg.culturalNotes.length
        ? `<div class="cultural-box">
             <h4>🏯 Điểm văn hóa Nhật cần nhớ (Cultural Notes)</h4>
             <ul>${dlg.culturalNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
           </div>`
        : "";

    return `
      <section class="dialogue-card">
        <div class="dialogue-head">
          <div>
            <h3 style="margin:0; font-size:18px; color:var(--indigo);">${escapeHtml(dlg.title)}</h3>
            <p style="margin:4px 0 0; font-size:13px; color:var(--ink-muted);">${escapeHtml(dlg.contextEn || "")}</p>
            ${recycledHtml}
          </div>
          <div class="dialogue-actions">
            <button type="button" class="btn btn-vermilion btn-sm" data-action="play-full-dialogue">
              ▶ Phát cả đoạn hội thoại
            </button>
            <button type="button" class="btn btn-outline btn-sm btn-stop-dialogue" data-action="stop-dialogue" disabled>
              ■ Dừng
            </button>
          </div>
        </div>

        <div class="dialogue-lines">${linesHtml}</div>
        ${culturalHtml}
      </section>
    `;
  }

  renderQuizTab(model, activeDay, quizState) {
    const cards = (activeDay.cards || []).filter((c) => c.type !== "dialogue");
    if (cards.length < 4) {
      return `
        <div class="empty-hidden-state">
          <div class="empty-hidden-icon">試</div>
          <h3>Cần ít nhất 4 thẻ để mở Luyện phản xạ</h3>
          <p style="color: var(--ink-muted); margin-top: 8px;">Hãy chọn ngày đã có đầy đủ flashcard (như Ngày 1, 2, 3) để luyện quiz.</p>
        </div>
      `;
    }

    const mode = model.state.quizMode || "visual";
    const q = quizState.currentQuestion;
    if (!q) return "";

    return `
      <section class="quiz-box">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <div class="fc-filter-pills">
            <button type="button" class="filter-pill ${mode === "visual" ? "is-active" : ""}" data-quiz-mode="visual">
              👁 Nhìn mặt chữ
            </button>
            <button type="button" class="filter-pill ${mode === "audio" ? "is-active" : ""}" data-quiz-mode="audio">
              🎧 Chỉ nghe âm thanh
            </button>
          </div>
          <div style="font-size:13.5px; font-weight:700; color:var(--matcha);">
            Điểm: ${quizState.score} / ${quizState.answered}
          </div>
        </div>

        <div style="font-size:13px; color:var(--ink-muted);">
          ${mode === "audio" ? "Bấm nút nghe và chọn đáp án đúng" : "Chọn cách đọc & nghĩa đúng cho thẻ sau:"}
        </div>

        ${
          mode === "audio"
            ? `<div style="margin:24px 0;">
                 <button type="button" class="btn btn-primary" data-speak="${escapeHtml(q.target.front)}" data-rate="0.9">
                   🔊 Nghe phát âm câu hỏi
                 </button>
               </div>`
            : `<div class="quiz-prompt">${escapeHtml(q.target.front)}</div>`
        }

        <div class="quiz-options">
          ${q.options
            .map((opt) => {
              let cls = "";
              if (quizState.selectedId) {
                if (opt.id === q.target.id) cls = "is-correct";
                else if (opt.id === quizState.selectedId) cls = "is-wrong";
              }
              return `
                <button
                  type="button"
                  class="quiz-opt ${cls}"
                  data-quiz-answer="${escapeHtml(opt.id)}"
                  ${quizState.selectedId ? "disabled" : ""}
                >
                  <div style="font-weight:800; color:var(--indigo);">${escapeHtml(opt.romaji || opt.front)}</div>
                  <div style="font-size:12.5px; color:var(--ink-muted); margin-top:3px;">${escapeHtml(opt.vi)}</div>
                </button>
              `;
            })
            .join("")}
        </div>

        ${
          quizState.selectedId
            ? `<div style="margin-top:20px;">
                 <button type="button" class="btn btn-primary" data-action="quiz-next">Câu tiếp theo →</button>
               </div>`
            : ""
        }
      </section>
    `;
  }

  renderRoadmapTab(model, activeVersion, activeDay) {
    const visibleDays = model.getDays(activeVersion, { includeHidden: false });
    const doneCount = visibleDays.filter((d) => d.completed).length;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <h3 style="margin:0; color:var(--indigo);">Lộ trình công khai (${visibleDays.length} bài)</h3>
        <span style="font-size:13px; font-weight:700; color:var(--matcha);">
          Tiến độ: ${doneCount}/${visibleDays.length} ngày đã hoàn thành
        </span>
      </div>
      <div class="roadmap-grid">
        ${visibleDays
          .map(
            (d) => `
          <div class="roadmap-card ${Number(d.day) === Number(activeDay.day) ? "is-current" : ""} ${d.completed ? "is-done" : ""}">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span class="day-pill" style="margin:0;">Ngày ${d.day} • ${escapeHtml(d.week || "")}</span>
                <span style="font-size:12px; font-weight:700; color:${d.completed ? "var(--matcha)" : "var(--ink-muted)"};">
                  ${d.completed ? "✓ Đã xong" : `${(d.cards || []).length} thẻ`}
                </span>
              </div>
              <div style="font-weight:700; font-size:14.5px; line-height:1.4; margin-bottom:6px;">
                ${escapeHtml(d.topic || d.title)}
              </div>
              ${d.notes ? `<div style="font-size:12px; color:var(--ink-muted); line-height:1.45;">💡 ${escapeHtml(d.notes)}</div>` : ""}
            </div>
            <div style="display:flex; justify-content:space-between; gap:8px; margin-top:6px;">
              <button type="button" class="btn btn-primary btn-sm" data-app-open-day="${d.day}">
                Học ngày này
              </button>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                data-action="toggle-day-complete"
                data-version-id="${escapeHtml(activeVersion.id)}"
                data-day="${d.day}"
              >
                ${d.completed ? "Bỏ đánh dấu" : "Xong"}
              </button>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  render(model, quizState) {
    const activeVersion = model.getActiveVersion({ includeHidden: false });
    const activeDay = model.getActiveDay({ includeHidden: false });
    const tab = model.state.activeTab || "flashcards";

    let mainBody = "";
    if (!activeVersion) {
      mainBody = this.renderEmptyHiddenState(
        "Hiện tại toàn bộ giáo trình đang ở chế độ tạm ẩn để cập nhật nội dung. Vui lòng quay lại sau."
      );
    } else if (!activeDay) {
      mainBody = this.renderEmptyHiddenState(
        `Giáo trình "${activeVersion.title}" hiện chưa mở bài học nào cho học viên.`
      );
    } else {
      let tabContent = "";
      if (tab === "flashcards") tabContent = this.renderFlashcardsTab(model, activeDay);
      else if (tab === "dialogue") tabContent = this.renderDialogueTab(activeDay);
      else if (tab === "quiz") tabContent = this.renderQuizTab(model, activeDay, quizState);
      else tabContent = this.renderRoadmapTab(model, activeVersion, activeDay);

      mainBody = `
        ${this.renderDaySelectorBar(model, activeVersion, activeDay)}
        ${this.renderDayGuideBanner(activeDay)}
        <nav class="app-tabs" role="tablist">
          <button type="button" class="app-tab ${tab === "flashcards" ? "is-active" : ""}" data-app-tab="flashcards">
            🗂 Flashcards (${(activeDay.cards || []).length})
          </button>
          <button type="button" class="app-tab ${tab === "dialogue" ? "is-active" : ""}" data-app-tab="dialogue">
            💬 Hội thoại thực tế
          </button>
          <button type="button" class="app-tab ${tab === "quiz" ? "is-active" : ""}" data-app-tab="quiz">
            ⚡ Luyện phản xạ
          </button>
          <button type="button" class="app-tab ${tab === "roadmap" ? "is-active" : ""}" data-app-tab="roadmap">
            📅 Lộ trình (${model.getDays(activeVersion, { includeHidden: false }).length} ngày)
          </button>
        </nav>
        ${tabContent}
      `;
    }

    this.root.innerHTML = `
      <div class="student-shell">
        ${this.renderHeader(model)}
        <main id="appMainContent">${mainBody}</main>
      </div>
    `;
  }
}

/* =========================================================
   ADMIN VIEW (#/admin — STUDIO QUẢN TRỊ)
   ========================================================= */
class AdminView {
  constructor(rootEl) {
    this.root = rootEl;
  }

  renderHeader(model) {
    const allVersions = model.getVersions({ includeHidden: true });
    const activeVersion = model.getActiveVersion({ includeHidden: true });

    const versionDropdown = renderCustomDropdown({
      id: "adminVersionDropdown",
      name: "admin-version",
      label: "Giáo trình đang chỉnh",
      alignRight: true,
      selectedValue: activeVersion ? activeVersion.id : "",
      items: allVersions.map((v) => {
        const openCount = (v.days || []).filter((d) => !d.hidden).length;
        return {
          value: v.id,
          title: v.title,
          meta: `Hiển thị ${openCount}/${(v.days || []).length} bài`,
          badge: v.hidden ? "Đang ẩn" : "Công khai",
          badgeType: v.hidden ? "is-hidden" : "is-success",
          muted: v.hidden
        };
      })
    });

    return `
      <header class="admin-header">
        <div class="admin-brand">
          <span class="admin-badge">STUDIO</span>
          <div>
            <h1 class="admin-title">Curriculum Control Center</h1>
            <p class="admin-subtitle">
              Quản lý phiên bản, ẩn/hiện bài học chưa hoàn thành & đồng bộ Excel / Google Sheets
            </p>
          </div>
        </div>

        <div class="admin-header-actions">
          <span class="sync-indicator">● Tự động đồng bộ đa tab</span>
          ${versionDropdown}
          <!-- Không hiển thị nút chuyển sang trang học viên -->
        </div>
      </header>
    `;
  }

  renderVisibilityTab(model) {
    const allVersions = model.getVersions({ includeHidden: true });
    const activeVersion = model.getActiveVersion({ includeHidden: true });
    const filter = model.state.adminDayFilter || "all";

    const versionCards = allVersions
      .map((v) => {
        const totalDays = (v.days || []).length;
        const visibleDays = (v.days || []).filter((d) => !d.hidden).length;
        const completeDays = (v.days || []).filter((d) => !model.isDayIncomplete(d)).length;
        const isActive = activeVersion && v.id === activeVersion.id;

        return `
          <div class="admin-version-card ${isActive ? "is-active" : ""} ${v.hidden ? "is-hidden-item" : ""}">
            <div>
              <div class="admin-version-title-row">
                <strong style="font-size:15.5px;">${escapeHtml(v.title)}</strong>
                <span class="visibility-pill ${v.hidden ? "is-hidden" : "is-public"}">
                  ${v.hidden ? "Đang ẩn (Nháp)" : "Đang công khai"}
                </span>
              </div>
              <p class="admin-version-meta">
                Mở cho học viên: <strong>${visibleDays}/${totalDays}</strong> bài • Đã có thẻ: <strong>${completeDays}/${totalDays}</strong> bài
              </p>
            </div>

            <div class="admin-version-footer">
              <label class="nd-switch" title="${v.hidden ? "Bật để hiển thị cho học viên" : "Tắt để ẩn khỏi học viên"}">
                <input
                  type="checkbox"
                  data-action="toggle-version-visibility"
                  data-version-id="${escapeHtml(v.id)}"
                  ${!v.hidden ? "checked" : ""}
                />
                <span class="nd-switch-track"></span>
                <span class="nd-switch-text">${v.hidden ? "Đang ẩn" : "Công khai"}</span>
              </label>

              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn-admin-ghost" data-action="select-version" data-version-id="${escapeHtml(v.id)}">Chọn</button>
                <button type="button" class="btn-admin-ghost" data-action="rename-version" data-version-id="${escapeHtml(v.id)}">Đổi tên</button>
                <button type="button" class="btn-admin-ghost" data-action="duplicate-version" data-version-id="${escapeHtml(v.id)}">Nhân bản</button>
                <button type="button" class="btn-admin-ghost" data-action="export-xlsx" data-version-id="${escapeHtml(v.id)}">Xuất .xlsx</button>
                ${
                  allVersions.length > 1
                    ? `<button type="button" class="btn-admin-danger" data-action="delete-version" data-version-id="${escapeHtml(v.id)}">Xóa</button>`
                    : ""
                }
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const allDays = activeVersion ? activeVersion.days || [] : [];
    const hiddenCount = allDays.filter((d) => d.hidden).length;
    const incompleteCount = allDays.filter((d) => model.isDayIncomplete(d)).length;

    const filteredDays = allDays.filter((d) => {
      if (filter === "visible") return !d.hidden;
      if (filter === "hidden") return d.hidden;
      if (filter === "incomplete") return model.isDayIncomplete(d);
      return true;
    });

    const dayRows = filteredDays.length
      ? filteredDays
          .map((d) => {
            const incomplete = model.isDayIncomplete(d);
            return `
              <div class="admin-day-row ${d.hidden ? "is-hidden-item" : ""}">
                <div class="admin-day-main">
                  <span class="admin-day-num">Ngày ${d.day}</span>
                  <div style="min-width:0;">
                    <div class="admin-day-title">${escapeHtml(d.title || d.topic || "Chưa có tiêu đề")}</div>
                    <div class="admin-day-sub">
                      ${escapeHtml(d.week || "")} • ${(d.cards || []).length} flashcard
                      ${d.dialogue ? " • Có hội thoại" : ""}
                      ${incomplete ? '<span class="tag-draft"> • Chưa hoàn thành</span>' : ""}
                    </div>
                  </div>
                </div>

                <div style="display:flex; align-items:center; gap:12px; flex-shrink:0;">
                  <button type="button" class="btn-admin-ghost" data-action="open-in-studio" data-day="${d.day}">
                    Soạn thẻ
                  </button>
                  <label class="nd-switch">
                    <input
                      type="checkbox"
                      data-action="toggle-day-visibility"
                      data-version-id="${escapeHtml(activeVersion.id)}"
                      data-day="${d.day}"
                      ${!d.hidden ? "checked" : ""}
                    />
                    <span class="nd-switch-track"></span>
                    <span class="nd-switch-text">${d.hidden ? "Đang ẩn" : "Hiện"}</span>
                  </label>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div style="padding:24px; text-align:center; color:var(--dark-muted);">Không có bài học nào khớp bộ lọc hiện tại.</div>`;

    return `
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>1. Quản lý & Chế độ Ẩn Giáo Trình</h2>
            <span class="admin-panel-sub">Giáo trình bật chế độ "Đang ẩn" sẽ không hiển thị ở danh sách chọn của học viên.</span>
          </div>
          <div class="admin-bulk-actions">
            <button type="button" class="btn-admin" data-action="create-version">+ Tạo giáo trình mới (Nháp)</button>
          </div>
        </div>
        <div class="admin-version-grid">${versionCards}</div>
      </section>

      ${
        activeVersion
          ? `<section class="admin-panel">
              <div class="admin-panel-head">
                <div>
                  <h2>2. Ẩn / Hiện từng bài học — ${escapeHtml(activeVersion.title)}</h2>
                  <span class="admin-panel-sub">
                    Đang ẩn <strong>${hiddenCount}/${allDays.length}</strong> bài • Có <strong>${incompleteCount}</strong> bài chưa có flashcard
                  </span>
                </div>
                <div class="admin-bulk-actions">
                  <button type="button" class="btn-admin" data-action="hide-incomplete-days" data-version-id="${escapeHtml(activeVersion.id)}">
                    🙈 Ẩn bài chưa hoàn thành (${incompleteCount})
                  </button>
                  <button type="button" class="btn-admin-ghost" data-action="show-all-days" data-version-id="${escapeHtml(activeVersion.id)}">
                    👁 Hiện tất cả
                  </button>
                  <button type="button" class="btn-admin-ghost" data-action="hide-all-days" data-version-id="${escapeHtml(activeVersion.id)}">
                    Ẩn tất cả
                  </button>
                </div>
              </div>

              <div class="fc-filter-pills" style="margin-bottom:14px;">
                <button type="button" class="btn-admin-ghost" style="${filter === "all" ? "border-color:var(--dark-accent);color:#c7d2fe;" : ""}" data-admin-day-filter="all">Tất cả (${allDays.length})</button>
                <button type="button" class="btn-admin-ghost" style="${filter === "visible" ? "border-color:var(--dark-accent);color:#c7d2fe;" : ""}" data-admin-day-filter="visible">Đang hiện (${allDays.length - hiddenCount})</button>
                <button type="button" class="btn-admin-ghost" style="${filter === "hidden" ? "border-color:var(--dark-accent);color:#c7d2fe;" : ""}" data-admin-day-filter="hidden">Đang ẩn (${hiddenCount})</button>
                <button type="button" class="btn-admin-ghost" style="${filter === "incomplete" ? "border-color:var(--dark-accent);color:#c7d2fe;" : ""}" data-admin-day-filter="incomplete">Chưa hoàn thành (${incompleteCount})</button>
              </div>

              <div class="admin-day-list">${dayRows}</div>
            </section>`
          : ""
      }
    `;
  }

  renderImportTab(model, importDraft) {
    const activeVersion = model.getActiveVersion({ includeHidden: true });
    const modeDropdown = renderCustomDropdown({
      id: "importModeDropdown",
      name: "import-mode",
      label: "Chế độ lưu lộ trình",
      fullWidth: true,
      selectedValue: importDraft.saveMode || "new",
      items: [
        {
          value: "new",
          title: "Tạo phiên bản giáo trình mới",
          meta: "VD: 30 ngày ver2, 30 ngày ver3 - N5",
          badge: "Khuyên dùng",
          badgeType: "is-success"
        },
        {
          value: "merge",
          title: `Cập nhật / Nối tiếp vào "${activeVersion ? activeVersion.title : "hiện tại"}"`,
          meta: "Ghi đè thông tin ngày trùng và giữ lại thẻ đã soạn"
        }
      ]
    });

    const sheetDropdown =
      !importDraft.isMultiSheet && importDraft.sheetNames && importDraft.sheetNames.length > 1
        ? renderCustomDropdown({
            id: "importSheetDropdown",
            name: "import-sheet",
            label: "Chọn Sheet trong file Excel",
            fullWidth: true,
            selectedValue: importDraft.selectedSheet,
            items: importDraft.sheetNames.map((s) => ({ value: s, title: s, meta: "Tab bảng tính" }))
          })
        : "";

    const importStats = importDraft.importStats || model.computeImportStats(importDraft.previewDays || []);
    const importSourceBadge =
      importDraft.sourceType === "xlsx-3sheet"
        ? `<div class="nd-badge is-success" style="display:inline-flex; margin-top:10px; padding:6px 10px;">✓ Đã tự động ghép 3 sheet Excel (LoTrinh + Flashcards + HoiThoai): ${importStats.days} ngày • ${importStats.cards} flashcards • ${importStats.dialogues} hội thoại (${importStats.dialogueLines} câu)</div>`
        : importDraft.sourceType === "json"
        ? `<div class="nd-badge is-success" style="display:inline-flex; margin-top:10px; padding:6px 10px;">✓ Đã nạp tệp JSON trọn bộ: ${importStats.days} ngày • ${importStats.cards} flashcards • ${importStats.dialogues} hội thoại (${importStats.dialogueLines} câu)</div>`
        : "";

    const previewRows = (importDraft.previewDays || []).slice(0, 8);
    const previewHtml = previewRows.length
      ? `
        <div style="margin-top:20px; padding-top:18px; border-top:1px solid var(--dark-border);">
          <h3 style="margin:0 0 12px; font-size:15.5px;">Xem trước dữ liệu (${importStats.days} ngày • ${importStats.cards} thẻ • ${importStats.dialogues} hội thoại)</h3>
          <div class="admin-grid-2">
            <div>${modeDropdown}</div>
            <div class="admin-field">
              <label>Tiêu đề phiên bản (khi tạo mới)</label>
              <input type="text" class="admin-input" id="importTitleInput" value="${escapeHtml(importDraft.title || `30 ngày ver${model.state.versions.length + 1}`)}" placeholder="VD: 30 ngày ver2" />
            </div>
          </div>

          <div style="display:flex; gap:18px; flex-wrap:wrap; margin:8px 0 14px;">
            <label class="nd-switch">
              <input type="checkbox" id="importStartHiddenToggle" ${importDraft.startHidden ? "checked" : ""} />
              <span class="nd-switch-track"></span>
              <span class="nd-switch-text" style="min-width:auto;">Lưu ở chế độ Ẩn (Nháp) trước khi công bố</span>
            </label>
          </div>

          <div class="preview-table-wrap">
            <table class="preview-table">
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Tuần</th>
                  <th>Nội dung học mới</th>
                  <th>Flashcards</th>
                  <th>Hội thoại</th>
                </tr>
              </thead>
              <tbody>
                ${previewRows
                  .map(
                    (d) => `
                  <tr>
                    <td><strong>Ngày ${d.day}</strong></td>
                    <td>${escapeHtml(d.week)}</td>
                    <td>${escapeHtml(d.topic)}</td>
                    <td>${(d.cards || []).length} thẻ</td>
                    <td>${d.dialogue && Array.isArray(d.dialogue.lines) && d.dialogue.lines.length ? `${d.dialogue.lines.length} câu` : "—"}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>

          <div style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-admin" data-action="commit-import">
              ✓ Lưu ${importDraft.previewDays.length} ngày vào giáo trình
            </button>
            <button type="button" class="btn-admin-ghost" data-action="clear-import-preview">Hủy bản xem trước</button>
          </div>
        </div>
      `
      : "";

    return `
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>Import Excel (1 hoặc 3 sheet) / JSON / CSV hoặc Google Sheets</h2>
            <span class="admin-panel-sub">Hỗ trợ tự động ghép Excel 3 sheet (LoTrinh + Flashcards + HoiThoai), nhập trọn bộ JSON, hoặc file 1 sheet / CSV.</span>
          </div>
          <button type="button" class="btn-admin-ghost" data-action="download-template-xlsx">
            ⬇ Tải file Excel mẫu (.xlsx)
          </button>
        </div>

        <div class="admin-grid-2">
          <div>
            <h3 style="margin:0 0 10px; font-size:14.5px;">1. Tải lên file Excel / JSON / CSV</h3>
            <label class="dropzone" for="excelFileInput" style="display:block;">
              <div style="font-size:26px; margin-bottom:6px;">📊</div>
              <div style="font-weight:700;">Bấm chọn file .xlsx, .xls, .json hoặc .csv</div>
              <div style="font-size:12px; color:var(--dark-muted); margin-top:4px;">Tự động nhận diện Excel 3 sheet (LoTrinh + Flashcards + HoiThoai) & JSON trọn bộ</div>
              <input type="file" id="excelFileInput" accept=".xlsx,.xls,.csv,.json" style="display:none;" />
            </label>
            ${importSourceBadge}
            ${sheetDropdown ? `<div style="margin-top:12px;">${sheetDropdown}</div>` : ""}
          </div>

          <div>
            <h3 style="margin:0 0 10px; font-size:14.5px;">2. Đồng bộ từ link Google Sheets</h3>
            <div class="admin-field">
              <label>Đường dẫn Google Sheets (cần bật quyền Xem cho bất kỳ ai có link)</label>
              <input type="url" class="admin-input" id="gsheetUrlInput" value="${escapeHtml(importDraft.sheetUrl || "")}" placeholder="https://docs.google.com/spreadsheets/d/..." />
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-admin" data-action="fetch-gsheet">↻ Kéo dữ liệu từ Google Sheets</button>
              <button type="button" class="btn-admin-ghost" data-action="fill-default-gsheet">Điền link Sheet 30 ngày của bạn</button>
            </div>
          </div>
        </div>

        <div style="margin-top:20px;">
          <h3 style="margin:0 0 8px; font-size:14.5px;">3. Dán nhanh từ bảng tính (Quick Paste CSV / TSV)</h3>
          <textarea class="admin-textarea" id="quickPasteInput" placeholder="Copy các dòng từ Google Sheets hoặc Excel rồi dán vào đây..."></textarea>
          <div style="margin-top:8px;">
            <button type="button" class="btn-admin-ghost" data-action="parse-quick-paste">Phân tích dữ liệu vừa dán</button>
          </div>
        </div>

        ${previewHtml}
      </section>
    `;
  }

  renderStudioTab(model) {
    const activeVersion = model.getActiveVersion({ includeHidden: true });
    if (!activeVersion) return "";
    const allDays = activeVersion.days || [];
    const selectedDay =
      allDays.find((d) => Number(d.day) === Number(model.state.adminStudioDay)) || allDays[0];

    const dayDropdown = renderCustomDropdown({
      id: "adminStudioDayDropdown",
      name: "admin-studio-day",
      label: "Chọn ngày học để biên soạn",
      fullWidth: true,
      searchable: allDays.length > 6,
      selectedValue: selectedDay ? selectedDay.day : "",
      items: allDays.map((d) => ({
        value: d.day,
        title: `Ngày ${d.day}: ${d.title || d.topic}`,
        meta: `${(d.cards || []).length} thẻ • ${d.week || ""}`,
        badge: d.hidden ? "Đang ẩn" : model.isDayIncomplete(d) ? "Chưa xong" : "Sẵn sàng",
        badgeType: d.hidden ? "is-hidden" : model.isDayIncomplete(d) ? "is-warn" : "is-success",
        muted: d.hidden
      }))
    });

    const cardTypeDropdown = renderCustomDropdown({
      id: "newCardTypeDropdown",
      name: "new-card-type",
      label: "Loại thẻ",
      fullWidth: true,
      selectedValue: model.state._draftCardType || "vocab",
      items: [
        { value: "kana", title: "Chữ cái Kana", meta: "Hiragana / Katakana" },
        { value: "vocab", title: "Từ vựng ứng dụng", meta: "Từ ghép & nghĩa song ngữ" },
        { value: "dialogue", title: "Câu hội thoại thực tế", meta: "Giao tiếp chuẩn văn hóa Nhật" }
      ]
    });

    const cardsListHtml =
      selectedDay && selectedDay.cards && selectedDay.cards.length
        ? selectedDay.cards
            .map(
              (c) => `
            <div class="studio-card-item">
              <div style="min-width:0;">
                <div style="font-weight:700; font-size:15px;">
                  <span class="jp">${escapeHtml(c.front)}</span>
                  <span style="color:#a5b4fc; font-size:13px; margin-left:8px;">${escapeHtml(c.romaji)}</span>
                </div>
                <div style="font-size:12.5px; color:var(--dark-muted); margin-top:2px;">
                  ${escapeHtml(c.vi)} ${c.en ? `• ${escapeHtml(c.en)}` : ""}
                </div>
              </div>
              <button type="button" class="btn-admin-danger" data-action="delete-card" data-card-id="${escapeHtml(c.id)}">
                Xóa
              </button>
            </div>
          `
            )
            .join("")
        : `<div style="padding:18px; text-align:center; color:var(--dark-muted); border:1px dashed var(--dark-border); border-radius:12px;">
             Ngày này chưa có thẻ nào. Bạn có thể bấm <strong>✨ Tự sinh thẻ mẫu</strong> hoặc thêm thủ công bên dưới.
           </div>`;

    return `
      <section class="admin-panel">
        <div class="admin-panel-head">
          <div style="flex:1; min-width:280px; max-width:520px;">
            ${dayDropdown}
          </div>
          <div class="admin-bulk-actions">
            <button type="button" class="btn-admin-ghost" data-action="add-new-day">+ Thêm ngày mới</button>
            ${
              selectedDay
                ? `<button type="button" class="btn-admin" data-action="autogen-day-cards">✨ Tự sinh thẻ mẫu từ ghi chú</button>`
                : ""
            }
          </div>
        </div>

        ${
          selectedDay
            ? `
          <div class="admin-grid-2" style="margin-top:16px;">
            <div>
              <h3 style="margin:0 0 12px; font-size:15px;">Thông tin Ngày ${selectedDay.day}</h3>
              <div class="admin-field">
                <label>Nội dung học mới / Tiêu đề</label>
                <input type="text" class="admin-input" id="studioTopicInput" value="${escapeHtml(selectedDay.topic || selectedDay.title)}" />
              </div>
              <div class="admin-field">
                <label>Tuần</label>
                <input type="text" class="admin-input" id="studioWeekInput" value="${escapeHtml(selectedDay.week || "")}" />
              </div>
              <div class="admin-field">
                <label>Ôn bài cũ</label>
                <input type="text" class="admin-input" id="studioReviewInput" value="${escapeHtml(selectedDay.review || "")}" />
              </div>
              <div class="admin-field">
                <label>Thực hành & Bài tập</label>
                <textarea class="admin-textarea" id="studioPracticeInput">${escapeHtml(selectedDay.practice || "")}</textarea>
              </div>
              <div class="admin-field">
                <label>Ghi chú & Mẹo nhớ</label>
                <textarea class="admin-textarea" id="studioNotesInput">${escapeHtml(selectedDay.notes || "")}</textarea>
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
                <label class="nd-switch">
                  <input type="checkbox" id="studioVisibleToggle" ${!selectedDay.hidden ? "checked" : ""} />
                  <span class="nd-switch-track"></span>
                  <span class="nd-switch-text">${selectedDay.hidden ? "Đang ẩn" : "Hiển thị"}</span>
                </label>
                <button type="button" class="btn-admin" data-action="save-day-meta">Lưu thông tin ngày</button>
              </div>
            </div>

            <div>
              <h3 style="margin:0 0 12px; font-size:15px;">Thêm Flashcard mới</h3>
              <div style="margin-bottom:12px;">${cardTypeDropdown}</div>
              <div class="admin-grid-2" style="gap:10px;">
                <div class="admin-field">
                  <label>Mặt trước (Tiếng Nhật)</label>
                  <input type="text" class="admin-input jp" id="newCardFront" placeholder="VD: さくら" />
                </div>
                <div class="admin-field">
                  <label>Romaji</label>
                  <input type="text" class="admin-input" id="newCardRomaji" placeholder="VD: sakura" />
                </div>
              </div>
              <div class="admin-field">
                <label>Nghĩa tiếng Việt</label>
                <input type="text" class="admin-input" id="newCardVi" placeholder="VD: Hoa anh đào" />
              </div>
              <div class="admin-field">
                <label>Mô tả tiếng Anh (EN)</label>
                <input type="text" class="admin-input" id="newCardEn" placeholder="VD: Cherry blossom" />
              </div>
              <div class="admin-field">
                <label>Mẹo ghi nhớ</label>
                <input type="text" class="admin-input" id="newCardHint" placeholder="Mẹo nhớ song ngữ Việt - Anh..." />
              </div>
              <button type="button" class="btn-admin" data-action="add-card">+ Thêm thẻ vào Ngày ${selectedDay.day}</button>

              <h3 style="margin:22px 0 10px; font-size:15px;">Danh sách thẻ hiện có (${(selectedDay.cards || []).length})</h3>
              <div style="max-height:320px; overflow-y:auto; padding-right:4px;">
                ${cardsListHtml}
              </div>
            </div>
          </div>
        `
            : ""
        }
      </section>
    `;
  }

  render(model, importDraft) {
    const tab = model.state.adminTab || "visibility";
    let body = "";
    if (tab === "visibility") body = this.renderVisibilityTab(model);
    else if (tab === "import") body = this.renderImportTab(model, importDraft);
    else body = this.renderStudioTab(model);

    this.root.innerHTML = `
      <div class="admin-shell">
        ${this.renderHeader(model)}
        <nav class="admin-tabs">
          <button type="button" class="admin-tab ${tab === "visibility" ? "is-active" : ""}" data-admin-tab="visibility">
            👁 Ẩn / Hiện Giáo Trình & Bài Học
          </button>
          <button type="button" class="admin-tab ${tab === "import" ? "is-active" : ""}" data-admin-tab="import">
            📥 Import Excel & Google Sheets
          </button>
          <button type="button" class="admin-tab ${tab === "studio" ? "is-active" : ""}" data-admin-tab="studio">
            ✏️ Day & Card Studio
          </button>
        </nav>
        <main>${body}</main>
      </div>
    `;
  }
}
