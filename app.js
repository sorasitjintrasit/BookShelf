const STORAGE_KEYS = {
    users: "lib_users_v1",
    books: "lib_books_v1",
    history: "lib_history_v1",
    currentUser: "lib_current_user_v1"
};

function initDB() {
    if (!localStorage.getItem(STORAGE_KEYS.users)) {
        const defaultUsers = [
            { id: "U001", username: "admin", password: "1234", fullName: "ผู้ดูแลระบบห้องสมุด", role: "admin" },
            { id: "U002", username: "member", password: "1234", fullName: "สมชาย ใจดี", role: "member" }
        ];
        localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(defaultUsers));
    }
    if (!localStorage.getItem(STORAGE_KEYS.books)) {
        const defaultBooks = [
            { code: "BK-001", title: "คนเดือนตุลา : อำนาจและรอยแตกร้าวในการเมืองไทย", author: "นักวิชาการอิสระ", category: "รัฐศาสตร์", status: "available", borrower: null, borrowDate: null },
            { code: "BK-002", title: "สงครามนิวเคลียร์ : นาทีชี้ชะตาโลก", author: "แอนนี่ เจคอบเซน", category: "ประวัติศาสตร์", status: "borrowed", borrower: "member", borrowDate: "2026-12-10" },
            { code: "BK-003", title: "ความคิดทางการเมืองและสังคม", author: "พิชิต ลิขิตกิจสมบูรณ์", category: "รัฐศาสตร์", status: "available", borrower: null, borrowDate: null },
            { code: "BK-004", title: "IR IS US การเมืองโลกหมุนรอบเรา", author: "ทีมรัฐศาสตร์ร่วมสมัย", category: "รัฐศาสตร์", status: "available", borrower: null, borrowDate: null },
            { code: "BK-005", title: "พื้นฐาน HTML, CSS และ JavaScript", author: "กิตติศักดิ์ พัฒนเว็บ", category: "เทคโนโลยี", status: "available", borrower: null, borrowDate: null },
            { code: "BK-006", title: "ฐานข้อมูลเบื้องต้นสำหรับนักพัฒนา", author: "วิชัย สารสนเทศ", category: "เทคโนโลยี", status: "borrowed", borrower: "member", borrowDate: "2026-12-12" }
        ];
        localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(defaultBooks));
    }
    if (!localStorage.getItem(STORAGE_KEYS.history)) {
        const defaultHistory = [
            { id: "H001", bookCode: "BK-002", bookTitle: "สงครามนิวเคลียร์ : นาทีชี้ชะตาโลก", username: "member", action: "ยืม", date: "2026-12-10" },
            { id: "H002", bookCode: "BK-006", bookTitle: "ฐานข้อมูลเบื้องต้นสำหรับนักพัฒนา", username: "member", action: "ยืม", date: "2026-12-12" }
        ];
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(defaultHistory));
    }
}

initDB();

function getData(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

function setData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getCurrentUser() {
    const raw = sessionStorage.getItem(STORAGE_KEYS.currentUser);
    return raw ? JSON.parse(raw) : null;
}

function logout() {
    sessionStorage.removeItem(STORAGE_KEYS.currentUser);
    window.location.href = "login.html";
}

function renderHeader(activePage) {
    const user = getCurrentUser();
    const el = document.getElementById("siteHeader");
    if (!el) return;

    const adminLink = user && user.role === "admin"
        ? `<a href="admin.html" class="${activePage === 'admin' ? 'active' : ''}">ผู้ดูแลระบบ</a>`
        : "";

    const rightArea = user
        ? `<span class="user-badge">${user.fullName} (${user.role === "admin" ? "แอดมิน" : "สมาชิก"})</span>
           <button type="button" class="btn-pill btn-white" onclick="logout()">ออกจากระบบ</button>`
        : `<a href="login.html" class="btn-pill btn-white">เข้าสู่ระบบ</a>`;

    el.innerHTML = `
    <div class="container header-inner">
        <a href="home.html" class="brand">
            <span class="brand-circle">📚</span>
            <span>ระบบยืม–คืนหนังสือ</span>
        </a>
        <nav class="nav-links">
            <a href="home.html" class="${activePage === 'home' ? 'active' : ''}">หน้าหลัก</a>
            <a href="borrow.html" class="${activePage === 'borrow' ? 'active' : ''}">ยืมหนังสือ</a>
            <a href="return.html" class="${activePage === 'return' ? 'active' : ''}">คืนหนังสือ</a>
            <a href="history.html" class="${activePage === 'history' ? 'active' : ''}">ประวัติยืม–คืน</a>
            ${adminLink}
        </nav>
        <div class="header-right">${rightArea}</div>
    </div>`;
}

function showAlert(id, msg, type = "error") {
    const box = document.getElementById(id);
    if (!box) return;
    box.textContent = msg;
    box.className = `alert show alert-${type}`;
}

function todayStr() {
    return new Date().toISOString().slice(0, 10);
}