document.addEventListener("DOMContentLoaded", () => {
  let login = sessionStorage.getItem('login');
    function getData() {
        let storedData = JSON.parse(localStorage.getItem("data")) || [];
        const username = document.getElementById('username');
        const password = document.getElementById('password');
        const loginButton = document.getElementById('login-button');
        
        loginButton.addEventListener('click', () => {
            console.log(true);
            if (username.value == "admin" && password.value == "admin") {
                sessionStorage.setItem('login', 'true');
                sessionStorage.setItem('role', 'admin');
                window.location.pathname = "./admin/admin.html";
                sessionStorage.setItem("username", "admin")
                sessionStorage.setItem("userkey", "admin")
            }
            for (const user of storedData) {
                if (username.value === user.username && password.value === user.password)     {
                    sessionStorage.setItem('login', 'true');
                    sessionStorage.setItem('role', 'user');
                    window.location.pathname = "/activity.html";
                    sessionStorage.setItem("username", username.value);
                    sessionStorage.setItem("userkey", user.key);
                } else if (username.value === '' || password.value === '') {
                    alert("Enter username and password first");
                    break;
                } 
            }
        })
    }
    if (login !== "true") {
        getData()
    } else {
        window.location.href = "activity.html"; 
    }
});