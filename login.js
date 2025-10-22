document.addEventListener("DOMContentLoaded", () => {
  let login = sessionStorage.getItem('login');
    async function getUserData(username, password) {
    try {
      const res = await fetch("https://localhost:7289/api/Auth/login",
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        }
      );
      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }
      const data = await res.json();
      return data; 
    } catch (error) {
      console.error("Error fetching user data:", error);
      return []; 
    }
  }
    async function getData() {
      const username = document.getElementById('username');
      const password = document.getElementById('password');
        // const storedData = await getUserData(username, password)
        const loginButton = document.getElementById('login-button');
        
        loginButton.addEventListener('click', async () => {
            console.log(true);
            if (username.value == "admin" && password.value == "admin") {
                sessionStorage.setItem('login', 'true');
                sessionStorage.setItem('role', 'admin');
                window.location.pathname = "./admin/admin.html";
                sessionStorage.setItem("username", "admin")
                sessionStorage.setItem("userkey", "admin")
            }

            const userInput = {
              username: document.getElementById('username').value,
              password: document.getElementById('password').value
            };
          try {
            const response = await fetch("https://localhost:7289/api/Auth/login", {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(userInput)
            });
            const data = await response.text();
            if (response.ok) {
              console.log('Login successful. Token:', data);
              localStorage.setItem('token', data);
              alert('Login successful');
            } else {
              alert('Login failed: ' + data);
            }
            sessionStorage.setItem("token", data);
            sessionStorage.setItem("login", "true");
            window.location.href = "activity.html";
          } catch (error) {
            console.error('Error:', error);
            alert('Network error');
          }
            })
    }
    if (login !== "true") {
        getData()
    } else {
        window.location.href = "activity.html"; 
    }
});