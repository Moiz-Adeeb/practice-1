// const data =
//   {
//   categoryData:
//     [

//     ], 
//   activityData:
//     [

//     ], 
//   skillsData:
//     [

//     ] 
// }
document.addEventListener("DOMContentLoaded", () => {
  let login = sessionStorage.getItem('login');
  let role = sessionStorage.getItem('role');
  const logoutBtn = document.getElementById('logout')

  function getData() {
  const userInput = document.getElementById("userInput");
  const passInput = document.getElementById("passInput");
  const addBtn = document.getElementById("add-button");
  const table = document.getElementById("category-table");
  const pagination = document.querySelector("ul.pagination");
  const searchInput = document.getElementById("searchInput");
  const sortToggle = document.getElementById("sorter");

  let currentPage = 1;
  const pageSize = 10;
  let sortAscending = undefined;

  async function getUserData() {
    try {
      const res = await fetch("https://localhost:7245/api/UserData");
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
  async function addUserData(data1) {
    try {
      await fetch("https://localhost:7245/api/UserData", 
        {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json'
          },
          body:  JSON.stringify(data1)
        })
      .then(response => {
          if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json();
      })
      .then(data => {
          console.log('Data successfully posted:', data);
      })
      .catch(error => {
          console.error('There was a problem with the fetch operation:', error);
      });
    } catch{
      console.log(err)
    }
  }

  async function updateUserData(userId, updatedUser) {
  try {
      const response = await fetch(`https://localhost:7245/api/UserData/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedUser),
      });
      if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
      return await response.json();
    } catch (err) {
      console.error("Error updating user:", err);
      return null;
    }
  }

  async function deleteUserData(userId) {
  try {
    const response = await fetch(`https://localhost:7245/api/UserData/${userId}`, {
      method: "DELETE"
    });
    if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
    return true;
  } catch (err) {
    console.error("Error deleting user:", err);
    return false;
  }
}

  async function loadData() {
    table.innerHTML = "";
    const storedData = await getUserData();
    const searchVal = searchInput.value.trim().toLowerCase() || "";
    if (searchVal) {
      storedData = storedData.filter((item) =>
        item.userName.toLowerCase().includes(searchVal)
      );
    }
    console.log(storedData)

    if (sortAscending) {
      storedData.sort((a, b) => a.value.localeCompare(b.value));
    } else if (sortAscending === false) {
      storedData.sort((b, a) => a.value.localeCompare(b.value));
    }

    const totalPages = Math.ceil(storedData.length / pageSize) || 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * pageSize;
    const pageData = storedData.slice(start, start + pageSize);

    pageData.forEach((item) => createRow(item));
    renderPagination(totalPages);
  }

  function createRow(data) {
    const row = document.createElement("tr");
    const valueCell = document.createElement("td");
    valueCell.textContent = "Username: " + data.userName;
    valueCell.classList.add("list-group-item");
    valueCell.dataset.key = data.userId;
    
    const btnCell = document.createElement("td");

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-warning btn-sm m-2";
    editBtn.textContent = "Edit";
    editBtn.dataset.key = data.userId;

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger btn-sm m-2";
    delBtn.textContent = "Delete";
    delBtn.dataset.key = data.userId;

    btnCell.appendChild(editBtn);
    btnCell.appendChild(delBtn);

    row.appendChild(valueCell);
    row.appendChild(btnCell);

    table.appendChild(row);
  }

  function renderPagination(totalPages) {
    pagination.innerHTML = "";
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
      const li = document.createElement("li");
      li.className = `page-item ${currentPage === i ? "active" : ""}`;
      li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
      li.addEventListener("click", (e) => {
        e.preventDefault();
        currentPage = i;
        loadData();
      });
      pagination.appendChild(li);
    }
  }

  addBtn.addEventListener("click", async () => {
    const val = userInput.value.trim();
    const pass = passInput.value.trim();
    if (!val && !pass) return alert("Enter both username nad password");
    if (val.length > 50) return alert("Max 50 characters allowed");
    let user = { userName: val, password: pass,  userId: Date.now()} 
    await addUserData(user);  
    userInput.value = "";
    passInput.value = "";
    loadData();
  });

  table.addEventListener("click", async (e) => {
    const key = e.target.dataset.key;
    if (!key) return;
    const storedData = await getUserData();
    const itemIndex = storedData.findIndex((item) => item.userId == key);
    if (itemIndex === -1) return;

    if (e.target.textContent === "Edit") {
      const userId = e.target.dataset.key;
      const newVal = prompt("Edit user:", storedData[itemIndex].userName);
      const newPass = prompt("Edit pass:", storedData[itemIndex].password);
      if ((newVal && newVal.trim() !== "" && newVal.length <= 50) && (newPass !== '')) {
        if (newVal && newPass) {
          let updatedUser = {
            userId: userId, 
            userName: newVal.trim(),
            password: newPass.trim()
          };
          console.log(updatedUser)
          await updateUserData(userId, updatedUser);
      }
    }
  }

    if (e.target.textContent === "Delete") {
      const userId = e.target.dataset.key;
      if (confirm("Delete this user?")) {
        const success = await deleteUserData(userId);
        if (success) {
          loadData(); 
        }
      }
    }

    if (e.target.classList.contains("list-group-item")) {
      alert(
        `You clicked the following User: ${storedData[itemIndex].userName}`
      );
    }
  });

  searchInput.addEventListener("input", () => {
    currentPage = 1;
    loadData();
  });

  sortToggle.addEventListener("click", () => {
    sortAscending = !sortAscending;
    loadData();
    sortToggle.textContent = sortAscending
      ? "Category Name \u2193"
      : "Category Name \u2191";
  });

  loadData();

  logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('role');
    sessionStorage.removeItem('login');
    window.location.href = "/login.html"; 
  })

  }
  if (login === "true") {
    if (role === "admin") {
        getData()
    } else {
        alert("You are not an admin")
        window.location.href = "/activity.html"; 
    }
  } else {
    const myModalElement = document.getElementById('myModal');
    const myModal = new bootstrap.Modal(myModalElement);
    myModal.toggle();
  }
});
