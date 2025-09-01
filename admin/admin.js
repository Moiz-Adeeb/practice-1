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
  // const idSortToggle = document.getElementById("idsorter");

  let currentPage = 1;
  const pageSize = 10;
  let sortAscending = undefined;
  let idSortAscending = undefined;
  // let storedData = JSON.parse(localStorage.getItem("userData")) || [];

  function loadData() {
    table.innerHTML = "";
    let storedData = JSON.parse(localStorage.getItem("data")) || [];

    const searchVal = searchInput.value.trim().toLowerCase() || "";
    if (searchVal) {
      storedData = storedData.filter((item) =>
        item.name.toLowerCase().includes(searchVal)
      );
    }

    if (sortAscending) {
      storedData.sort((a, b) => a.value.localeCompare(b.value));
    } else if (sortAscending === false) {
      storedData.sort((b, a) => a.value.localeCompare(b.value));
    }

    // if (idSortAscending) {
    //   storedData.sort((a, b) => a.value.localeCompare(b.value));
    // } else if (sortAscending === false) {
    //   storedData.sort((b, a) => a.value.localeCompare(b.value));
    // }

    const totalPages = Math.ceil(storedData.length / pageSize) || 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * pageSize;
    const pageData = storedData.slice(start, start + pageSize);

    pageData.forEach((item) => createRow(item));
    renderPagination(totalPages);
  }

  function createRow(data) {
    const row = document.createElement("tr");

    // const keyCell = document.createElement("td");
    // keyCell.textContent = data.key;

    const valueCell = document.createElement("td");
    valueCell.textContent = "Username: " + data.username;
    valueCell.classList.add("list-group-item");
    valueCell.dataset.key = data.key;
    
    // const passCell = document.createElement("td");
    // passCell.textContent = "Password: " + data.password;
    // passCell.classList.add("list-group-item");
    // passCell.dataset.key = data.key;

    const btnCell = document.createElement("td");

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-warning btn-sm m-2";
    editBtn.textContent = "Edit";
    editBtn.dataset.key = data.key;

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger btn-sm m-2";
    delBtn.textContent = "Delete";
    delBtn.dataset.key = data.key;

    btnCell.appendChild(editBtn);
    btnCell.appendChild(delBtn);

    // row.appendChild(keyCell);
    row.appendChild(valueCell);
    // row.appendChild(passCell);
    row.appendChild(btnCell);

    table.appendChild(row);
    // console.log(data)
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

  addBtn.addEventListener("click", () => {
    const val = userInput.value.trim();
    const pass = passInput.value.trim();
    if (!val && !pass) return alert("Enter both username nad password");
    if (val.length > 50) return alert("Max 50 characters allowed");
    
    const storedData = JSON.parse(localStorage.getItem("data")) || [];  
    if (storedData.find(user => user.username === val)) {
      alert("A user with this name already exists choose another name")
    } else {
      storedData.push({ username: val, password: pass,  key: Date.now()});
      localStorage.setItem("data", JSON.stringify(storedData));
      // localStorage.setItem(userInput.value, JSON.stringify(data))
    }

    userInput.value = "";
    passInput.value = "";
    loadData();
  });

  table.addEventListener("click", (e) => {
    const key = e.target.dataset.key;
    if (!key) return;

    let storedData = JSON.parse(localStorage.getItem("data")) || [];
    const itemIndex = storedData.findIndex((item) => item.key == key);
    if (itemIndex === -1) return;

    if (e.target.textContent === "Edit") {
      const newVal = prompt("Edit user:", storedData[itemIndex].username);
      const newPass = prompt("Edit pass:", storedData[itemIndex].password);
      if ((newVal && newVal.trim() !== "" && newVal.length <= 50) && (newPass !== '')) {
        storedData[itemIndex].username = newVal.trim();
        storedData[itemIndex].password = newPass.trim();
        localStorage.setItem("data", JSON.stringify(storedData));
        loadData();
      }
    }

    if (e.target.textContent === "Delete") {
      if (confirm("Delete this category?")) {
        storedData.splice(itemIndex, 1);
        localStorage.setItem("data", JSON.stringify(storedData));

        const totalPages = Math.ceil(storedData.length / pageSize) || 1;
        if ((currentPage - 1) * pageSize >= storedData.length) {
          currentPage = Math.max(1, currentPage - 1);
        }
        loadData();
      }
    }

    if (e.target.classList.contains("list-group-item")) {
      alert(
        `You clicked the following category: ${storedData[itemIndex].username}`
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

  // idSortToggle.addEventListener("click", () => {
  //   idSortAscending = !idSortAscending;
  //   loadData();
  //   idSortToggle.textContent = idSortAscending
  //     ? "Key \u2193"
  //     : "Key \u2191";
  // });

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
