/* Phone-Free Schools Implementation Kit - Progressive Enhancement Script
 * All core navigation, reading, and printing work without JavaScript.
 */
(function () {
  "use strict";

  /* 1. Print buttons */
  var printButtons = document.querySelectorAll("[data-print]");
  for (var i = 0; i < printButtons.length; i++) {
    printButtons[i].addEventListener("click", function () {
      window.print();
    });
  }

  /* 2. Close mobile navigation <details> when a link inside it is clicked */
  var mobileNav = document.querySelector(".mobile-nav-details");
  if (mobileNav) {
    mobileNav.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.closest && target.closest("a")) {
        mobileNav.removeAttribute("open");
      }
    });
  }

  /* 3. Highlight active heading in the on-page table of contents */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll(".page-toc-link[href^='#']")
  );
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    var headingMap = [];
    for (var j = 0; j < tocLinks.length; j++) {
      var id = tocLinks[j].getAttribute("href").slice(1);
      var heading = document.getElementById(id);
      if (heading) {
        headingMap.push({ heading: heading, link: tocLinks[j] });
      }
    }

    if (headingMap.length > 0) {
      var setActive = function (activeLink) {
        for (var k = 0; k < tocLinks.length; k++) {
          if (tocLinks[k] === activeLink) {
            tocLinks[k].classList.add("is-active");
          } else {
            tocLinks[k].classList.remove("is-active");
          }
        }
      };

      var observer = new IntersectionObserver(
        function (entries) {
          for (var e = 0; e < entries.length; e++) {
            if (entries[e].isIntersecting) {
              for (var m = 0; m < headingMap.length; m++) {
                if (headingMap[m].heading === entries[e].target) {
                  setActive(headingMap[m].link);
                  break;
                }
              }
            }
          }
        },
        {
          rootMargin: "-80px 0px -70% 0px",
          threshold: 0
        }
      );

      for (var n = 0; n < headingMap.length; n++) {
        observer.observe(headingMap[n].heading);
      }
    }
  }

  /* 4. Interactive State Law Tracker search, category filter, and sorting */
  var trackerWraps = document.querySelectorAll('[data-state-tracker="true"]');
  for (var t = 0; t < trackerWraps.length; t++) {
    (function (wrap) {
      var table = wrap.querySelector("table");
      if (!table || !table.tBodies || table.tBodies.length === 0) return;

      var tbody = table.tBodies[0];
      var allRows = Array.prototype.slice.call(tbody.rows);
      var totalCount = allRows.length;

      var searchInput = wrap.querySelector("[data-tracker-search]");
      var resetBtn = wrap.querySelector("[data-tracker-reset]");
      var filterButtons = Array.prototype.slice.call(
        wrap.querySelectorAll("[data-tracker-category]")
      );
      var statusEl = wrap.querySelector("[data-tracker-status]");
      var emptyEl = wrap.querySelector("[data-tracker-empty]");

      var activeCategory = "all";

      function applyFilters() {
        var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        var shown = 0;

        for (var r = 0; r < allRows.length; r++) {
          var row = allRows[r];
          var jurisdictionText = (row.cells[0] ? row.cells[0].textContent : "").toLowerCase();
          var statuteText = (row.cells[1] ? row.cells[1].textContent : "").toLowerCase();
          var categoryText = (row.cells[2] ? row.cells[2].textContent : "").trim();
          var summaryText = (row.cells[3] ? row.cells[3].textContent : "").toLowerCase();

          var catMatch =
            activeCategory === "all" ||
            categoryText.toLowerCase() === activeCategory.toLowerCase();
          var queryMatch =
            !query ||
            jurisdictionText.indexOf(query) !== -1 ||
            statuteText.indexOf(query) !== -1 ||
            categoryText.toLowerCase().indexOf(query) !== -1 ||
            summaryText.indexOf(query) !== -1;

          if (catMatch && queryMatch) {
            row.hidden = false;
            shown++;
          } else {
            row.hidden = true;
          }
        }

        if (statusEl) {
          var catLabel = activeCategory === "all" ? "all categories" : activeCategory;
          statusEl.textContent =
            "Showing " + shown + " of " + totalCount + " jurisdictions (" + catLabel + ").";
        }
        if (emptyEl) {
          emptyEl.hidden = shown > 0;
        }
      }

      if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
      }

      for (var b = 0; b < filterButtons.length; b++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            activeCategory = btn.getAttribute("data-tracker-category") || "all";
            for (var x = 0; x < filterButtons.length; x++) {
              filterButtons[x].setAttribute(
                "aria-pressed",
                filterButtons[x] === btn ? "true" : "false"
              );
            }
            applyFilters();
          });
        })(filterButtons[b]);
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          if (searchInput) searchInput.value = "";
          activeCategory = "all";
          for (var x = 0; x < filterButtons.length; x++) {
            var isAll = filterButtons[x].getAttribute("data-tracker-category") === "all";
            filterButtons[x].setAttribute("aria-pressed", isAll ? "true" : "false");
          }
          applyFilters();
          if (searchInput) searchInput.focus();
        });
      }

      /* Column sorting on the tracker table */
      if (table.tHead) {
        var headers = table.tHead.querySelectorAll("th");
        for (var h = 0; h < headers.length; h++) {
          (function (th, colIdx) {
            var label = th.textContent.trim();
            var sortBtn = document.createElement("button");
            sortBtn.type = "button";
            sortBtn.className = "sort-btn";
            sortBtn.innerHTML =
              '<span></span><span class="sort-indicator" aria-hidden="true">&#8597;</span>';
            sortBtn.firstChild.textContent = label;
            th.textContent = "";
            th.appendChild(sortBtn);
            th.setAttribute("aria-sort", "none");

            sortBtn.addEventListener("click", function () {
              var current = th.getAttribute("aria-sort");
              var nextDir = current === "ascending" ? "descending" : "ascending";
              for (var z = 0; z < headers.length; z++) {
                headers[z].setAttribute("aria-sort", "none");
                var ind = headers[z].querySelector(".sort-indicator");
                if (ind) ind.innerHTML = "&#8597;";
              }
              th.setAttribute("aria-sort", nextDir);
              var activeInd = th.querySelector(".sort-indicator");
              if (activeInd) {
                activeInd.innerHTML = nextDir === "ascending" ? "&#8593;" : "&#8595;";
              }

              allRows.sort(function (a, b) {
                var va = (a.cells[colIdx] ? a.cells[colIdx].textContent : "").trim().toLowerCase();
                var vb = (b.cells[colIdx] ? b.cells[colIdx].textContent : "").trim().toLowerCase();
                var cmp = va.localeCompare(vb);
                return nextDir === "ascending" ? cmp : -cmp;
              });

              for (var r = 0; r < allRows.length; r++) {
                tbody.appendChild(allRows[r]);
              }
            });
          })(headers[h], h);
        }
      }

      applyFilters();
    })(trackerWraps[t]);
  }

  /* 5. Clipboard helper for template Copy text and AI Copy prompt buttons */
  function copyToClipboard(text, onSuccess) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(onSuccess, function () {
        fallbackCopy(text, onSuccess);
      });
    } else {
      fallbackCopy(text, onSuccess);
    }
  }

  function fallbackCopy(text, onSuccess) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      onSuccess();
    } catch (_err) {
      // Clipboard unavailable in this browser context
    }
    document.body.removeChild(ta);
  }

  function flashButtonLabel(btn, copiedText, originalText, statusEl) {
    btn.textContent = copiedText;
    btn.classList.add("is-copied");
    if (statusEl) {
      statusEl.textContent = copiedText;
    }
    window.setTimeout(function () {
      btn.textContent = originalText;
      btn.classList.remove("is-copied");
      if (statusEl) {
        statusEl.textContent = "";
      }
    }, 2200);
  }

  var copyTemplateButtons = document.querySelectorAll("[data-copy-template]");
  for (var ct = 0; ct < copyTemplateButtons.length; ct++) {
    (function (btn) {
      var originalLabel = btn.textContent.trim();
      btn.addEventListener("click", function () {
        var bar = btn.closest(".action-bar");
        var sourceEl = bar ? bar.querySelector("[data-copy-source-text]") : null;
        var statusEl = bar ? bar.querySelector("[data-copy-status]") : null;
        var rawText = sourceEl ? sourceEl.textContent.replace(/<\\\/script/gi, "</script") : "";
        if (!rawText) return;
        copyToClipboard(rawText, function () {
          flashButtonLabel(btn, "Copied!", originalLabel, statusEl);
        });
      });
    })(copyTemplateButtons[ct]);
  }

  var copyPromptButtons = document.querySelectorAll("[data-copy-prompt]");
  for (var cp = 0; cp < copyPromptButtons.length; cp++) {
    (function (btn) {
      var originalLabel = btn.textContent.trim();
      btn.addEventListener("click", function () {
        var wrap = btn.closest(".prompt-code-block");
        var codeEl = wrap ? wrap.querySelector("pre code") : null;
        var text = codeEl ? codeEl.textContent.trim() : "";
        if (!text) return;
        copyToClipboard(text, function () {
          flashButtonLabel(btn, "Copied!", originalLabel, null);
        });
      });
    })(copyPromptButtons[cp]);
  }
})();
