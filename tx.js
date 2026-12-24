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
            $("preview").innerHTML = `<p class="tx-empty">📖<br>ไม่มีหนังสือที่ต้องคืน<br><a href="home.html">ไปเลือกหนังสือ</a></p>`;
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

    function load(selected) {
        $("bookCode").innerHTML = visibleBooks().map(b =>
            `<option value="${esc(b.code)}" ${b.code === selected ? "selected" : ""}>${esc(b.code)} — ${esc(b.title)}${isBorrow && b.status !== "available" ? " (ถูกยืมแล้ว)" : ""}</option>`
        ).join("") || `<option value="">-- ไม่มีหนังสือที่ต้องคืน --</option>`;
        preview();
    }

    $("bookCode").addEventListener("change", preview);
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
