const STORAGE_KEYS = {
    users: "lib_users_v1",
    books: "lib_books_v1",
    history: "lib_history_v1",
    currentUser: "lib_current_user_v1"
};
const CATEGORIES = {
    "ประวัติศาสตร์ ศาสนา วัฒนธรรม การเมืองการปกครอง": ["ศาสนาและปรัชญา", "ประวัติศาสตร์ทั่วไป", "รัฐศาสตร์", "ประวัติศาสตร์ประเทศไทย", "ประวัติศาสตร์ประเทศต่างๆ", "สังคมศาสตร์"],
    "หนังสือการ์ตูน": ["หนังสือการ์ตูนวิทยาศาสตร์", "หนังสือการ์ตูนความรู้ทั่วไป", "หนังสือการ์ตูนประวัติศาสตร์", "หนังสือการ์ตูนทั่วไป", "การเงินการลงทุน, หนังสือการ์ตูนคณิตศาสตร์", "การพัฒนาตนเอง"],
    "อัตชีวประวัติ ชีวประวัติ": ["ชีวประวัติทั่วไป", "ชีวประวัติพระมหากษัตริย์", "ชีวประวัติพระ ภิกษุ ภิกษุณี สามเณร", "อัตชีวประวัติ ชีวประวัติ-อัตชีวประวัติทั่วไป", "ชีวประวัตินักการเมือง", "ชีวประวัตินักธุรกิจ", "ชีวประวัตินักวิทยาศาสตร์และเทคโนโลยี"],
    "คู่มือเรียน/สอบ, หนังสือเตรียมสอบ": ["คู่มือสอบเข้า – บรรจุ, หนังสือสอบ ก.พ.", "ประถมต้น", "มัธยมปลาย, หนังสือ TPAT", "คู่มือสอบเข้า, หนังสือ TGAT", "ประถมปลาย", "อุดมศึกษา, หนังสือ TCAS", "อนุบาล", "มัธยมต้น", "หนังสืออ่านนอกเวลา", "อาชีวศึกษา, หนังสือเรียน", "ประถม + มัธยม", "สอบอื่นๆ"],
    "อื่นๆ": ["เทคโนโลยี"]
};

function fillCategories(select, firstLabel) {
    select.innerHTML = `<option value="">${firstLabel}</option>` +
        Object.entries(CATEGORIES).map(([group, list]) =>
            `<optgroup label="${group}">${list.map(c => `<option value="${c}">${c}</option>`).join("")}</optgroup>`
        ).join("");
}

function requireLogin() {
    const user = getCurrentUser();
    if (!user) window.location.href = "login.html";
    return user;
}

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
            { code: "BK-002", title: "สงครามนิวเคลียร์ : อุบัติการณ์ 72 นาทีชี้ชะตาโลก", author: "แอนนี่ เจคอบเซน", category: "ประวัติศาสตร์", status: "borrowed", borrower: "member", borrowDate: "2026-12-10" },
            { code: "BK-003", title: "ความคิดทางการเมืองและสังคม", author: "พิชิต ลิขิตกิจสมบูรณ์", category: "รัฐศาสตร์", status: "available", borrower: null, borrowDate: null },
            { code: "BK-004", title: "IR IS US การเมืองโลกหมุนรอบเรา", author: "ทีมรัฐศาสตร์ร่วมสมัย", category: "รัฐศาสตร์", status: "available", borrower: null, borrowDate: null },
            { code: "BK-005", title: "พื้นฐาน HTML, CSS และ JavaScript", author: "กิตติศักดิ์ พัฒนเว็บ", category: "เทคโนโลยี", status: "available", borrower: null, borrowDate: null },
            { code: "BK-006", title: "ระบบฐานข้อมูล (Database Systems) ฉบับปรับปรุงเพิ่มเติม", author: "โอภาส เอี่ยมสิริวงศ์", category: "เทคโนโลยี", status: "borrowed", borrower: "member", borrowDate: "2026-12-12" }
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
                : `<a href="login.html" class="btn-pill btn-white">เข้าสู่ระบบ</a>
           <a href="register.html" class="btn-pill" style="color:#fff;border:1px solid #fff;">สร้างบัญชี</a>`;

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
    return new Date().toLocaleDateString("sv-SE");
}

// หนังสือชีวประวัติที่เพิ่มใหม่ (เพิ่มเฉพาะรหัสที่ยังไม่มี ข้อมูลยืม–คืนเดิมไม่หาย)
[
    "คริสเตียโน โรนัลโด เทพบุตรลูกหนัง",
    "กวนอู : ค้นความจริงจากนักรบสู่เทพเจ้า",
    "คิดแบบผู้นำ ทำเพื่อประชาชน",
    "ไดอาน่า สตอรี่",
    "ตี๋ใหญ่ นักฆ่ามหากาฬ",
    "อดอล์ฟ ฮิตเลอร์ : Adolf Hitler",
    "มิคาเอล วิทท์มันน์ เสือรถถังไทเกอร์แห่งนาซีเยอรมัน (ปกแข็ง)",
    "จอมพลรอมเมล สุภาพบุรุษยุทธภูมิเดือด : Rommel",
    "ยอดคนธรรมดา เนลสัน แมนเดลา",
    "ชีวิตอุทิศเพื่อสยาม อำมาตย์เอก พระอาจวิทยาคม นพ. จอร์จ บี แม็คฟาร์แลนด์",
    "วีรบุรุษสามก๊ก 27 ขุนศึกผู้เป็นเลิศ",
    "Mark Zuckerberg พระเจ้าแห่งดาวดวงใหม่",
    "สุมาอี้ จิ้งจอกเจ้าเล่ห์ผู้สยบขงเบ้ง",
    "เรวัช ลูกปืนไม่เลือกยศ",
    "Messi - ชีวประวัติเมสซี่",
    "สี จิ้นผิง มังกรเหนือมังกร",
    "เหมา เจ๋อตง : มนุษย์ ไม่ใช่พระเจ้า",
    ["Infantry Attacks : บันทึกจากแนวรบ", "Erwin Rommel"],
    ["ลิงคอล์น มหาบุรุษ : Lincoln the Unknown", "Dale Carnegie"],
    "เติ้ง เสี่ยวผิง ปฏิวัติแห่งการปฏิวัติจีน",
    "โทโยโทมิ ฮิเดโยชิ: สร้างโอกาสเพื่อยึดแผ่นดิน : Toyotomi Hideyoshi"
].forEach((item, i) => {
    const [title, author = "ไม่ระบุ"] = [].concat(item);
    const code = "BK-" + String(i + 7).padStart(3, "0");
    const books = getData(STORAGE_KEYS.books);
    if (books.some(b => b.code === code)) return;
    books.push({ code, title, author, category: "ชีวประวัติทั่วไป", status: "available", borrower: null, borrowDate: null });
    setData(STORAGE_KEYS.books, books);
});


// หนังสือชีวประวัติพระมหากษัตริย์
[
    "แผ่นดินพระมงกุฎเกล้าฯ : ประวัติศาสตร์ การเมือง อำนาจ และราชบัลลังก์",
    "สมเด็จพระนเรศวรมหาราช 400 ปีของการครองราชย์",
    "พระเจ้าตาก เบื้องต้น",
    "เจาะตำนานพระนเรศวร",
    "กองกำลังพระเจ้าตากสิน : King Taksin's Troops",
    "ธรรมดีที่พ่อทำ",
    "7 ตำนานสมเด็จพระบูรพกษัตริย์แห่งสยาม สมเด็จพระนารายณ์มหาราช",
    "ไขตำนานพระนเรศวร"
].forEach((title, i) => {
    const code = "BK-" + String(i + 28).padStart(3, "0");
    const books = getData(STORAGE_KEYS.books);
    if (books.some(b => b.code === code)) return;
    books.push({ code, title, author: "ไม่ระบุ", category: "ชีวประวัติพระมหากษัตริย์", status: "available", borrower: null, borrowDate: null });
    setData(STORAGE_KEYS.books, books);
});

["พระบาทสมเด็จพระจุลจอมเกล้าฯ-เจ้าแผ่นดินสยาม", "พระนเรศวรมหาราช หลากมุมมอง"].forEach((title, i) => {
    const code = "BK-" + String(i + 36).padStart(3, "0");
    const books = getData(STORAGE_KEYS.books);
    if (books.some(b => b.code === code)) return;
    books.push({ code, title, author: "ไม่ระบุ", category: "ชีวประวัติพระมหากษัตริย์", status: "available", borrower: null, borrowDate: null });
    setData(STORAGE_KEYS.books, books);
});
