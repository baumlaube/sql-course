/* SQL-Kurs · gemeinsame Bausteine: Hell/Dunkel, Quiz, Vorhersage, Hilfe-Leiter, Ich-kann-Liste.
   Grundlage: Calc-Kurs. Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* privater Modus: egal */ } },
  };

  const T = (x) => (window.T ? window.T(x) : x);   // Sprachhilfe (i18n.js), falls geladen

  /* Hell / Dunkel */
  const saved = store.get("sql-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest(".theme-btn");
    if (!b) return;
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store.set("sql-theme", next);
  });

  /** Rückmeldung in einem .fb-Element anzeigen. kind: ok | hint | info */
  function feedback(el, html, kind) {
    el.className = "fb show " + kind;
    el.innerHTML = T(html);
  }

  /**
   * Eine Auswahlfrage (z. B. Vorhersage „Überleg:“). Antworten in el.querySelectorAll(".choice").
   * opts: { right: index, why, miss: [Satz je falscher Antwort], fb: Element, onDone(ok) }
   */
  function pick(box, opts) {
    const buttons = [...box.querySelectorAll(".choice")];
    buttons.forEach((b, i) => b.addEventListener("click", () => {
      buttons.forEach((x, xi) => { x.disabled = true; if (xi === opts.right) x.classList.add("right"); });
      const ok = i === opts.right;
      if (!ok) b.classList.add("wrong");
      const miss = !ok && opts.miss && opts.miss[i] ? T(opts.miss[i]) + " " : "";
      if (opts.fb) feedback(opts.fb, (ok ? T("✔ Richtig!") : T("✘ Nicht ganz.")) + " " + miss + T(opts.why || ""), ok ? "ok" : "hint");
      if (opts.onDone) opts.onDone(ok);
    }));
  }

  /** Zwischenstand nur für diese Sitzung (übersteht F5 und Sprachwechsel, am nächsten Tag frisch). */
  const PRE = () => "sitzung:" + location.pathname + ":";
  function sitzung(name) {
    const k = PRE() + name;
    return {
      get() { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch (e) { return null; } },
      set(v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* egal */ } },
    };
  }
  const mische = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const knopf = (text, cls = "btn") => {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls; b.textContent = text;
    return b;
  };

  /**
   * Quiz: questions = [{ q, options:[...], right: index, why, miss:[...] }]
   * miss (optional): pro Antwort ein Satz zum typischen Denkfehler dahinter (null bei der richtigen).
   * opts.onDone(richtig, alle): wenn alle Fragen beantwortet sind.
   * opts.einzeln („Weißt du noch?“, 12/2026): eine Frage nach der anderen („Frage 2 von 3“), „Weiter →“ erst nach
   * der Antwort, „← Zurück“ zeigt die vorige beantwortet. Wunsch der Lehrkraft: eine Aufgabe pro Bildschirm (DaZ).
   */
  function quiz(el, questions, opts = {}) {
    if (opts.einzeln) return quizEinzeln(el, questions, opts);
    let answered = 0, correct = 0;
    const score = document.createElement("p");
    score.className = "quiz-score";
    score.setAttribute("aria-live", "polite");
    questions.forEach((item, qi) => {
      const q = document.createElement("p");
      q.className = "quiz-q";
      q.innerHTML = `${qi + 1}. <span class="t">${item.q}</span>`;
      el.appendChild(q);
      if (item.html) {                     // z. B. ein Skript als Bild der Blöcke
        const extra = document.createElement("div");
        extra.className = "quiz-extra";
        extra.innerHTML = item.html;
        el.appendChild(extra);
      }
      const box = document.createElement("div");
      box.className = "choices";
      const why = document.createElement("p");
      why.className = "fb quiz-why";
      item.options.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "choice";
        b.innerHTML = opt;
        box.appendChild(b);
      });
      pick(box, {
        right: item.right, why: item.why, miss: item.miss, fb: why,
        onDone(ok) {
          answered++; if (ok) correct++;
          if (answered === questions.length) {
            score.innerHTML = correct === questions.length
              ? T(`🏆 ${correct} von ${questions.length} – stark!`)
              : T(`${correct} von ${questions.length} richtig. Lies dir die Erklärungen noch einmal durch.`);
            if (opts.onDone) opts.onDone(correct, questions.length);
          }
        },
      });
      el.appendChild(box);
      el.appendChild(why);
    });
    el.appendChild(score);
  }

  function quizEinzeln(el, questions, opts) {
    // .schrittweise: register.js zählt den Schritt erst als erledigt, wenn hier .fertig steht
    el.classList.add("schrittweise");
    const n = questions.length;
    const mem = sitzung("quiz:" + (el.id || "quiz"));
    let st = mem.get();
    if (!st || !Array.isArray(st.antw) || st.antw.length !== n) st = { antw: questions.map(() => null), i: 0, fertig: false };

    function zeige() {
      el.innerHTML = "";
      if (st.i >= n) return ende();
      const item = questions[st.i];
      const nr = document.createElement("p");
      nr.className = "wdh-step";
      nr.textContent = T(`Frage ${st.i + 1} von ${n}`);
      const q = document.createElement("p");
      q.className = "quiz-q";
      q.innerHTML = `<span class="t">${T(item.q)}</span>`;
      el.append(nr, q);
      if (item.html) {
        const extra = document.createElement("div");
        extra.className = "quiz-extra";
        extra.innerHTML = item.html;
        el.appendChild(extra);
      }
      const box = document.createElement("div");
      box.className = "choices";
      const why = document.createElement("p");
      why.className = "fb quiz-why";
      why.setAttribute("aria-live", "polite");
      const btns = item.options.map((opt, oi) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice"; b.innerHTML = opt;
        b.addEventListener("click", () => { if (st.antw[st.i] !== null) return; st.antw[st.i] = oi; mem.set(st); antwort(oi); });
        box.appendChild(b);
        return b;
      });
      const row = document.createElement("div");
      row.className = "btn-row";
      const zurueck = knopf(T("← Zurück"), "btn secondary");
      zurueck.hidden = st.i === 0;
      zurueck.addEventListener("click", () => { st.i--; mem.set(st); zeige(); });
      const weiter = knopf(st.i + 1 < n ? T("Weiter →") : T("Fertig"));
      weiter.hidden = true;
      weiter.addEventListener("click", () => { st.i++; mem.set(st); zeige(); });
      row.append(zurueck, weiter);
      function antwort(oi) {
        const ok = oi === item.right;
        btns.forEach((x, xi) => { x.disabled = true; if (xi === item.right) x.classList.add("right"); });
        if (!ok) btns[oi].classList.add("wrong");
        const miss = !ok && item.miss && item.miss[oi] ? T(item.miss[oi]) + " " : "";
        feedback(why, (ok ? T("✔ Richtig!") : T("✘ Nicht ganz.")) + " " + miss + T(item.why || ""), ok ? "ok" : "hint");
        weiter.hidden = false;
      }
      el.append(box, why, row);
      if (st.antw[st.i] !== null) antwort(st.antw[st.i]);
    }

    function ende() {
      const r = st.antw.filter((a, k) => a === questions[k].right).length;
      const p = document.createElement("p");
      p.className = "quiz-score";
      p.setAttribute("aria-live", "polite");
      p.innerHTML = r === n ? T(`🏆 ${r} von ${n} – stark!`) : T(`${r} von ${n} richtig. Lies dir die Erklärungen noch einmal durch.`);
      const row = document.createElement("div");
      row.className = "btn-row";
      const zurueck = knopf(T("← Zurück"), "btn secondary");
      zurueck.addEventListener("click", () => { st.i = n - 1; mem.set(st); zeige(); });
      row.appendChild(zurueck);
      el.append(p, row);
      el.classList.add("fertig");
      if (!st.fertig) { st.fertig = true; mem.set(st); }
      if (opts.onDone) opts.onDone(r, n);
    }
    zeige();
  }

  /**
   * Kurz-Check in Runden (übernommen aus dem Calc-Kurs, 12/2026): Aus dem Fragenpool (Format wie bei quiz)
   * kommen opts.ziehen Fragen (Standard 4) einzeln nacheinander, die Antworten jedes Mal neu gemischt.
   * Nur die erste Antwort zählt. Rückmeldung sofort: richtig → why, falsch → miss (die richtige Antwort wird
   * nicht verraten). Ab opts.mindestens richtigen (Standard 3 von 4) ist der Check geschafft (opts.onDone),
   * sonst neue Runde mit anderen Fragen. Grund: Schüler klickten wahllos, bis alles grün war.
   * Antworten dürfen darum nie von ihrer Position abhängen („Beide oben“, „A und B“ geht nicht).
   */
  function kurzCheck(el, pool, opts = {}) {
    el.classList.add("schrittweise");
    const n = Math.min(opts.ziehen || 4, pool.length);
    const need = Math.min(opts.mindestens || Math.ceil(n * 0.75), n);
    const mem = sitzung("check:" + (el.id || "quiz"));
    // Zustand: { runde: [[frage, [Antwort-Reihenfolge]], …], i, antw: [gewählte Position | …], fertig }
    let st = mem.get();
    let vorher = null;

    function neueRunde() {
      let ids;
      do { ids = mische(pool.map((_, k) => k)).slice(0, n); }   // nicht genau dieselben Fragen wie eben
      while (vorher && pool.length > n && ids.slice().sort().join() === vorher);
      vorher = ids.slice().sort().join();
      st = { runde: ids.map((k) => [k, mische(pool[k].options.map((_, o) => o))]), i: 0, antw: [], fertig: false };
      mem.set(st);
      zeige();
    }
    const richtig = () => st.antw.filter((a, k) => a != null && st.runde[k][1][a] === pool[st.runde[k][0]].right).length;

    function zeige() {
      el.innerHTML = "";
      if (st.i >= n) return ergebnis();
      const [k, ord] = st.runde[st.i];
      const item = pool[k];
      const nr = document.createElement("p");
      nr.className = "wdh-step";
      nr.textContent = T(`Frage ${st.i + 1} von ${n}`);
      const q = document.createElement("p");
      q.className = "quiz-q";
      q.innerHTML = `<span class="t">${T(item.q)}</span>`;
      const box = document.createElement("div");
      box.className = "choices";
      const why = document.createElement("p");
      why.className = "fb quiz-why";
      why.setAttribute("aria-live", "polite");
      const row = document.createElement("div");
      row.className = "btn-row";
      const weiter = knopf(st.i + 1 < n ? T("Weiter →") : T("Auswerten"));
      weiter.hidden = true;
      weiter.addEventListener("click", () => { st.i++; mem.set(st); zeige(); });
      row.appendChild(weiter);
      const btns = ord.map((o, pos) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "choice";
        b.innerHTML = T(item.options[o]);
        b.addEventListener("click", () => {
          if (st.antw[st.i] != null) return;
          st.antw[st.i] = pos; mem.set(st);
          antwort(pos);
        });
        box.appendChild(b);
        return b;
      });
      function antwort(pos) {
        const o = ord[pos];
        btns.forEach((b) => { b.disabled = true; });
        if (o === item.right) {
          btns[pos].classList.add("right");
          feedback(why, T("✔ Richtig!") + " " + T(item.why), "ok");
        } else {
          btns[pos].classList.add("wrong");
          const miss = item.miss && item.miss[o] ? T(item.miss[o]) : T("Das passt nicht. Schau dir das Thema in den Reitern davor noch einmal an.");
          feedback(why, T("✘ Nicht ganz.") + " " + miss, "hint");
        }
        why.classList.add("quiz-why");
        weiter.hidden = false;
      }
      el.append(nr, q, box, why, row);
      if (st.antw[st.i] != null) antwort(st.antw[st.i]);
    }

    function ergebnis() {
      const r = richtig();
      const p = document.createElement("p");
      p.className = "quiz-score";
      p.setAttribute("aria-live", "polite");
      el.appendChild(p);
      if (r >= need) {
        p.innerHTML = r === n ? T(`🏆 ${n} von ${n} – stark!`) : T(`✔ ${r} von ${n} richtig – geschafft!`);
        el.classList.add("fertig");
        if (!st.fertig) { st.fertig = true; mem.set(st); }
        if (opts.onDone) opts.onDone(r, n);
        return;
      }
      p.innerHTML = T(`${r} von ${n} richtig. Du brauchst ${need}.`);
      const tipp = document.createElement("p");
      tipp.className = "note";
      tipp.textContent = T("Schau in den Reitern davor noch einmal nach. Die neue Runde hat andere Fragen.");
      const row = document.createElement("div");
      row.className = "btn-row";
      const neu = knopf(T("↻ Neue Runde"));
      neu.addEventListener("click", neueRunde);
      row.appendChild(neu);
      el.append(tipp, row);
    }

    const ok = st && Array.isArray(st.runde) && st.runde.length === n && st.runde.every(([k, ord]) => pool[k] && ord.length === pool[k].options.length);
    if (ok) { vorher = st.runde.map(([k]) => k).sort().join(); zeige(); } else neueRunde();
  }

  /**
   * Hilfe-Leiter: Tipp 1 → Tipp 2 → … → Lösung. Jede Stufe erst nach Klick.
   * steps = ["Tipp 1", "Tipp 2", "Lösung: …"] (die letzte Stufe heißt „Lösung zeigen“)
   */
  function hints(el, steps) {
    el.classList.add("hints");
    const list = document.createElement("ol");
    list.className = "hints-list";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn secondary";
    let n = 0;
    const label = () => {
      btn.textContent = n === steps.length - 1 ? T("🔑 Lösung zeigen") : T(`💡 Tipp ${n + 1}`);
    };
    btn.addEventListener("click", () => {
      const li = document.createElement("li");
      li.innerHTML = T(steps[n]);
      if (n === steps.length - 1) li.className = "hints-sol";
      list.appendChild(li);
      n++;
      if (n >= steps.length) btn.remove(); else label();
    });
    label();
    el.appendChild(list);
    el.appendChild(btn);
  }

  /** Ich-kann-Liste, die sich das Gerät merkt (nur lokal, nichts wird gesendet). */
  function checklist(el, key) {
    const boxes = [...el.querySelectorAll("input[type=checkbox]")];
    // Für die Startseite: „sql-fertig-<key>“ = 1, wenn alles abgehakt ist (Häkchen und „3/8“ am Reiter).
    const summary = () => store.set(`sql-fertig-${key}`, boxes.every((b) => b.checked) ? "1" : "0");
    boxes.forEach((cb, i) => {
      const k = `sql-${key}-${i}`;
      cb.checked = store.get(k) === "1";
      cb.addEventListener("change", () => { store.set(k, cb.checked ? "1" : "0"); summary(); });
    });
    summary();
  }


  /**
   * Start-Check (Diagnose): eine Aufgabe nach der anderen, ein Versuch, keine Note.
   * Am Ende ein Bericht: welche Themen sitzen und wo man nachschlagen soll (mit Link).
   * items = [{ thema, q, html?, options, right, miss, why }                       – Antwort anklicken
   *          { thema, q, labor: {…Labor.create-Optionen…} }]                       – im SQL-Labor lösen (beliebig oft probieren)
   * opts  = { key: "k6-01", themen: { Name: { href, titel, station? } }, onReport(ergebnis) }
   * Das Ergebnis bleibt nur auf diesem Gerät (localStorage), nichts wird gesendet.
   */
  function diagnose(el, items, opts) {
    const skey = `sql-check-${opts.key}`;
    const themen = opts.themen || {};
    el.classList.add("diag");
    let res = [];
    let saved = null;
    try { saved = JSON.parse(store.get(skey) || "null"); } catch (e) { saved = null; }

    function report(r) {
      el.innerHTML = "";
      const ok = r.filter(Boolean).length;
      const per = {};
      items.forEach((it, i) => { (per[it.thema] = per[it.thema] || []).push(r[i]); });
      const head = document.createElement("p");
      head.className = "diag-score";
      head.innerHTML = T(`Dein Ergebnis: <strong>${ok} von ${items.length}</strong> Aufgaben richtig.`);
      const list = document.createElement("ul");
      list.className = "diag-report";
      const luecken = [];
      Object.keys(per).forEach((t) => {
        const n = per[t].length, k = per[t].filter(Boolean).length;
        const li = document.createElement("li");
        const th = themen[t] || {};
        if (k === n) { li.className = "sitzt"; li.innerHTML = `<span class="diag-ico">✔</span><span><strong>${T(t)}</strong> – ${T("sitzt.")}</span>`; }
        else {
          luecken.push(t);
          li.className = "luecke";
          li.innerHTML = `<span class="diag-ico">↺</span><span><strong>${T(t)}</strong> – ${T(`${k} von ${n} richtig.`)} `
            + (th.href ? `${T("Schlag nach:")} <a href="${th.href}">${T(th.titel || th.href)}</a>` : "")
            + (th.station ? ` · ${T("Üb hier:")} <a href="#${th.station}">${T(th.stationTitel || "Station")}</a>` : "")
            + "</span>";
        }
        list.appendChild(li);
      });
      const end = document.createElement("p");
      end.className = "diag-end";
      end.innerHTML = luecken.length
        ? T("Üb zuerst die Themen mit ↺. Die Links führen zur Lektion aus Klasse 5 und zu einer Übung hier auf der Seite.")
        : T("🏆 Alles sitzt! Mach unten mit den Plus-Aufgaben weiter.");
      const again = document.createElement("button");
      again.type = "button"; again.className = "btn secondary";
      again.textContent = T("↺ Start-Check noch einmal machen");
      again.addEventListener("click", () => { store.set(skey, ""); res = []; show(0); el.scrollIntoView({ block: "start" }); if (opts.onReport) opts.onReport(null); });
      el.append(head, list, end, again);
      if (opts.onReport) opts.onReport({ richtig: ok, von: items.length, luecken });
    }

    function show(i) {
      if (i >= items.length) { store.set(skey, JSON.stringify(res)); report(res); return; }
      const it = items[i];
      el.innerHTML = "";
      const step = document.createElement("p");
      step.className = "diag-step";
      step.innerHTML = `${T(`Aufgabe ${i + 1} von ${items.length}`)} <span class="chip">${T(it.thema)}</span>`;
      const bar = document.createElement("div");
      bar.className = "diag-bar";
      bar.innerHTML = `<span style="width:${Math.round(100 * i / items.length)}%"></span>`;
      const q = document.createElement("p");
      q.className = "quiz-q";
      q.innerHTML = T(it.q);
      el.append(bar, step, q);
      if (it.html) { const x = document.createElement("div"); x.className = "quiz-extra"; x.innerHTML = it.html; el.appendChild(x); }
      const fb = document.createElement("p");
      fb.className = "fb";
      fb.setAttribute("aria-live", "polite");
      const next = document.createElement("button");
      next.type = "button"; next.className = "btn diag-next";
      const go = (ok) => { res[i] = ok; show(i + 1); el.scrollIntoView({ block: "start" }); };
      if (it.labor) {
        let geloest = false;
        const host = document.createElement("div");
        el.appendChild(host);
        next.className = "btn secondary diag-next";
        next.textContent = T("Weiß ich nicht – weiter →");
        const cfg = Object.assign({}, it.labor, {
          onRun(tr, ok, api) {
            if (it.labor.onRun) it.labor.onRun(tr, ok, api);
            if (ok && !geloest) { geloest = true; next.className = "btn diag-next"; next.textContent = T("Weiter →"); }
          },
        });
        window.Labor.create(host, cfg);
        next.addEventListener("click", () => go(geloest));
        el.append(next);
        return;
      }
      const box = document.createElement("div");
      box.className = "choices";
      let answered = null;
      it.options.forEach((opt, oi) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "choice"; b.innerHTML = opt;
        b.addEventListener("click", () => {
          if (answered !== null) return;
          answered = oi === it.right;
          box.querySelectorAll("button").forEach((x, xi) => { x.disabled = true; if (xi === it.right) x.classList.add("right"); });
          if (!answered) b.classList.add("wrong");
          const miss = !answered && it.miss && it.miss[oi] ? T(it.miss[oi]) + " " : "";
          feedback(fb, (answered ? T("✔ Richtig!") : T("✘ Nicht ganz.")) + " " + miss + T(it.why || ""), answered ? "ok" : "hint");
          next.hidden = false;
        });
        box.appendChild(b);
      });
      next.textContent = i === items.length - 1 ? T("Zum Bericht →") : T("Weiter →");
      next.hidden = true;
      next.addEventListener("click", () => go(answered));
      el.append(box, fb, next);
    }

    if (Array.isArray(saved) && saved.length === items.length) { res = saved; report(saved); }
    else {
      const start = document.createElement("button");
      start.type = "button"; start.className = "btn";
      start.textContent = T("Start-Check beginnen");
      start.addEventListener("click", () => show(0));
      el.appendChild(start);
    }
  }

  /* Die Startseite öffnet beim nächsten Mal gleich die Klasse der zuletzt besuchten Lektion. */
  const jg = location.pathname.match(/\/(k\d)\/[^/]+\.html$/);
  if (jg) store.set("sql-klasse", jg[1]);

  /* Fachwörter: Wer die Sprachhilfe benutzt, sieht die Wortliste gleich aufgeklappt. */
  document.addEventListener("DOMContentLoaded", () => {
    if (document.documentElement.lang && document.documentElement.lang !== "de") {
      document.querySelectorAll("details.woerter").forEach((d) => { d.open = true; });
    }
  });

  /* Erklärungen direkt an Knöpfen: data-tipp="…" – mit der Maus als Tooltip (CSS),
     am Touch-Gerät kurz eingeblendet. data-tipp-einmal="schlüssel": am Touch-Gerät nur beim ersten Mal. */
  const gezeigt = new Set();
  let blase = null, blaseTimer = null;
  document.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType !== "touch") return;
    const el = ev.target.closest("[data-tipp]");
    if (!el) return;
    const einmal = el.dataset.tippEinmal;
    if (einmal) { if (gezeigt.has(einmal)) return; gezeigt.add(einmal); }
    if (!blase) { blase = document.createElement("div"); blase.className = "tipp-blase"; blase.setAttribute("role", "status"); document.body.appendChild(blase); }
    blase.textContent = T(el.dataset.tipp);
    const r = el.getBoundingClientRect();
    blase.style.left = Math.max(8, Math.min(window.innerWidth - 268, r.left + r.width / 2 - 130)) + "px";
    blase.style.top = (window.scrollY + r.bottom + 8) + "px";
    blase.classList.add("zeigen");
    clearTimeout(blaseTimer);
    blaseTimer = setTimeout(() => blase.classList.remove("zeigen"), 2600);
  }, { passive: true });

  window.Kurs = { feedback, pick, quiz, kurzCheck, hints, checklist, diagnose, store, sitzung };
})();
