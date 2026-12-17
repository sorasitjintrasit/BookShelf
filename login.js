

document.getElementById("loginForm")
    .addEventListener("submit", function (event) {
        event.preventDefault();


        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("message");

        const user = users.find(function (item) {
            return item.username === username &&
                   item.password === password ;

        });

        if (user) {
            sessionStorage.setItem("username", user.username);


            window.location.href = "home.html";
        } else {
            message.textContent =
                "ชื่อผู้ใช้ รหัสผ่าน ";
        }
    });