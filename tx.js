document.addEventListener("DOMContentLoaded", () => {
    const mode = document.body.dataset.mode; // "borrow" หรือ "return"
    const isBorrow = mode === "borrow";
    renderHeader(mode);
    const user = getCurrentUser();
    if (!user) { window.location.href = "login.html"; return; }

    const $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const thaiDate = d => d.toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
    const today = () => new Date().toLocaleDateString("sv-SE");

    if (isBorrow) {
        $("borrower").value = user.username;
        $("borrower").readOnly = user.role !== "admin";
    }

    function visibleBooks() {
        const books = getData(STORAGE_KEYS.books);
        return isBorrow ? books : books.filter(b =>
            b.status === "borrowed" && (user.role === "admin" || b.borrower === user.username));
    }

    function preview() {
        const b = visibleBooks().find(x => x.code === $("bookCode").value);
        $("txButton").disabled = !b || (isBorrow && b.status !== "available");
        if (!b) {
            $("preview").innerHTML = `<p class="tx-empty">📖<br>ไม่มีหนังสือให้แสดง<br><a href="home.html">ไปเลือกหนังสือ</a></p>`;
            return;
        }
        const free = b.status === "available";
        const due = new Date();
        due.setDate(due.getDate() + 7);
        const rows = [["รหัส", b.code], ["ชื่อเรื่อง", b.title], ["ผู้แต่ง", b.author], ["หมวดหมู่", b.category],
            ["สถานะ", free ? "ว่าง" : "ถูกยืมแล้ว"]];
        if (isBorrow && free) rows.push(["กำหนดคืน (7 วัน)", thaiDate(due)]);
        if (!isBorrow) rows.push(["ผู้ยืม", b.borrower], ["วันที่ยืม", b.borrowDate ? thaiDate(new Date(b.borrowDate + "T00:00")) : "-"]);
        $("preview").innerHTML = `
            <div class="tx-cover ${free ? "" : "busy"}">${esc(b.title)}
                <img src="covers/${encodeURIComponent(b.code)}.jpg" alt="" onerror="this.remove()">
            </div>
            <dl class="tx-meta">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
    }

    // ช่องเดียว: พิมพ์ค้นหาและเลือกจากรายการ (select เดิมซ่อนไว้เก็บค่า)
    const select = $("bookCode");
    const box = document.createElement("div");
    const search = document.createElement("input");
    const list = document.createElement("div");
    box.className = "picker";
    list.className = "picker-list";
    list.hidden = true;
    search.id = "bookSearch";
    search.autocomplete = "off";
    search.placeholder = "พิมพ์ตัวอักษรเพื่อค้นหาหนังสือ";
    box.append(search, list);
    select.hidden = true;
    select.required = false;
    select.before(box);
    document.querySelector('label[for="bookCode"]').htmlFor = "bookSearch";

    const label = b => `${b.code} — ${b.title}${isBorrow && b.status !== "available" ? " (ถูกยืมแล้ว)" : ""}`;
    const current = () => visibleBooks().find(b => b.code === select.value);

    function show(query) {
        const q = query.trim().toLowerCase();
        const starts = b => Number(b.title.toLowerCase().startsWith(q) || b.code.toLowerCase().startsWith(q));
        const found = visibleBooks().filter(b => `${b.code} ${b.title} ${b.author}`.toLowerCase().includes(q));
        if (q) found.sort((x, y) => starts(y) - starts(x));
        list.innerHTML = found.map(b => `<button type="button" data-code="${esc(b.code)}" title="${esc(b.title)}">${esc(label(b))}</button>`).join("")
            || `<p>ไม่พบหนังสือ</p>`;
        list.hidden = false;
        list.scrollTop = 0;
    }

    function close() {
        list.hidden = true;
        search.value = current() ? label(current()) : "";
    }

    function pick(code) {
        select.value = code;
        close();
        preview();
    }

    search.addEventListener("focus", () => { search.select(); show(""); });
    search.addEventListener("click", () => { if (list.hidden) show(""); });
    search.addEventListener("input", () => show(search.value));
    search.addEventListener("keydown", e => {
        if (e.key === "Escape") close();
        if (e.key !== "Enter") return;
        e.preventDefault();
        const first = list.querySelector("button");
        if (!list.hidden && first) pick(first.dataset.code);
    });
    list.addEventListener("mousedown", e => e.preventDefault()); // กันรายการปิดก่อนคลิกติด
    list.addEventListener("click", e => {
        const item = e.target.closest("button[data-code]");
        if (item) pick(item.dataset.code);
    });
    box.addEventListener("focusout", e => { if (!box.contains(e.relatedTarget)) close(); });

    function load(selected) {
        select.innerHTML = visibleBooks().map(b =>
            `<option value="${esc(b.code)}" ${b.code === selected ? "selected" : ""}>${esc(label(b))}</option>`
        ).join("") || `<option value=""></option>`;
        search.placeholder = visibleBooks().length ? "พิมพ์ตัวอักษรเพื่อค้นหาหนังสือ" : "ไม่มีหนังสือให้เลือก";
        close();
        preview();
    }

    $("txForm").addEventListener("submit", e => {
        e.preventDefault();
        const books = getData(STORAGE_KEYS.books);
        const book = books.find(b => b.code === $("bookCode").value);
        if (!book || book.status !== (isBorrow ? "available" : "borrowed")) {
            showAlert("txAlert", "ทำรายการกับเล่มนี้ไม่ได้", "error");
            load();
            return;
        }
        const name = isBorrow ? $("borrower").value.trim() : book.borrower;
        if (isBorrow && !getData(STORAGE_KEYS.users).some(u => u.username === name)) {
            showAlert("txAlert", "ไม่พบชื่อผู้ใช้งานนี้", "error");
            return;
        }
        book.status = isBorrow ? "borrowed" : "available";
        book.borrower = isBorrow ? name : null;
        book.borrowDate = isBorrow ? today() : null;
        setData(STORAGE_KEYS.books, books);

        const history = getData(STORAGE_KEYS.history);
        const action = isBorrow ? "ยืม" : "คืน";
        history.unshift({ id: "H" + String(history.length + 1).padStart(3, "0"), bookCode: book.code,
            bookTitle: book.title, username: name, action, date: today() });
        setData(STORAGE_KEYS.history, history);

        showAlert("txAlert", `${action}หนังสือ "${book.title}" สำเร็จแล้ว`, "success");
        load(book.code);
    });

    load(new URLSearchParams(window.location.search).get("code"));
});
