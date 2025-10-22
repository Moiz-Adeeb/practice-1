document.addEventListener("DOMContentLoaded", () => {
  let login = sessionStorage.getItem('login');
  let role = sessionStorage.getItem('role');
  const logoutBtn = document.getElementById('logout')


  function getData() {
  const dataInput = document.getElementById("dataInput");
  const addBtn = document.getElementById("add-button");
  const table = document.getElementById("category-table");
  const pagination = document.querySelector("ul.pagination");
  const searchInput = document.getElementById("searchInput");
  const sortToggle = document.getElementById("sorter");
  // const idSortToggle = document.getElementById("idsorter");
  let username = sessionStorage.getItem("userkey")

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
    async function getCategoryData() {
    try {
      const res = await fetch(`https://localhost:7245/api/CategoryData/all`);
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

  async function loadData() {
    table.innerHTML = "";
    let storedData = await getCategoryData();
    const searchVal = searchInput.value.trim().toLowerCase() || "";
    if (searchVal) {
      storedData = storedData.filter((item) => 
        item.value.toLowerCase().includes(searchVal)
      );
    }

    if (sortAscending) {
      storedData.sort((a, b) => a.value.localeCompare(b.value));
    } else if (sortAscending === false) {
      storedData.sort((b, a) => a.value.localeCompare(b.value));
    }

    const totalPages = Math.ceil(storedData.length / pageSize) || 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * pageSize;
    const pageData = storedData.slice(start, start + pageSize);
    storedData.forEach((item) => createRow(item));
    renderPagination(totalPages);
  }

    const getUsers = async () => {
    let data = await getUserData();
    return data
  }

  async function userNameFor(key) {
    const user = await getUsers();
    let users = user.find((u) => String(u.userId) === String(key));
    return users ? users.userName : "No User Found"
  }

  async function createRow(data) {
    const row = document.createElement("tr");

    const userCell = document.createElement('td')
    userCell.textContent = await userNameFor(data.userId);

    // const keyCell = document.createElement("td");
    // keyCell.textContent = data.key;

    const valueCell = document.createElement("td");
    valueCell.textContent = data.categoryName;
    valueCell.classList.add("list-group-item");
    valueCell.dataset.key = data.categoryId;

    const btnCell = document.createElement("td");

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-warning btn-sm me-2";
    editBtn.textContent = "Edit";
    editBtn.dataset.key = data.categoryId;

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger btn-sm";
    delBtn.textContent = "Delete";
    delBtn.dataset.key = data.categoryId;

    btnCell.appendChild(editBtn);
    btnCell.appendChild(delBtn);

    row.appendChild(userCell);
    // row.appendChild(keyCell);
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

  addBtn.addEventListener("click", () => {
    const val = dataInput.value.trim();
    if (!val) return alert("Enter a category name");
    if (val.length > 50) return alert("Max 50 characters allowed");

    const storedData = JSON.parse(localStorage.getItem("categoryData")) || [];

    // item = storedData.find(user => user.username === username);
    storedData.push({ value: val, key: Date.now(), user: username });
    localStorage.setItem("categoryData", JSON.stringify(storedData));

    dataInput.value = "";
    loadData();
  });

  table.addEventListener("click", (e) => {
    const key = e.target.dataset.key;
    if (!key) return;

    let storedData = JSON.parse(localStorage.getItem("categoryData")) || [];
    const itemIndex = storedData.findIndex((item) => item.key == key);
    if (itemIndex === -1) return;

    if (e.target.textContent === "Edit") {
      const newVal = prompt("Edit category:", storedData[itemIndex].value);
      if (newVal && newVal.trim() !== "" && newVal.length <= 50) {
        storedData[itemIndex].value = newVal.trim();
        localStorage.setItem("categoryData", JSON.stringify(storedData));
        loadData();
      }
    }

    if (e.target.textContent === "Delete") {
      if (confirm("Delete this category?")) {
        storedData.splice(itemIndex, 1);
        localStorage.setItem("categoryData", JSON.stringify(storedData));

        // const totalPages = Math.ceil(storedData.length / pageSize) || 1;
        // if ((currentPage - 1) * pageSize >= storedData.length) {
        //   currentPage = Math.max(1, currentPage - 1);
        // }
        loadData();
      }
    }

    if (e.target.classList.contains("list-group-item")) {
      alert(
        `You clicked the following category: ${storedData[itemIndex].value}`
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
  }

  logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('role');
  sessionStorage.removeItem('login');
  window.location.href = "/login.html"; 
})

  if (login === "true") {
     if (role === "admin") {
        getData()
    } else {
        alert("You are not an admin")
        window.location.href = "/admin/admin.html"; 
    }
  } else {
    const myModalElement = document.getElementById('myModal');
    const myModal = new bootstrap.Modal(myModalElement);
    myModal.toggle();
  }
});

// const data =
//   {
//   categoryData:
//     [
//       {
//       value: "",
//       key: "",
//       },
//       {
//       value: "",
//       key: "",
//       },
//       {
//       value: "",
//       key: "",
//       },
//     ], 
//   activityData:
//     [
//       {
//       value: "",
//       key: "",
//       },
//       {
//       value: "",
//       key: "",
//       },
//       {
//       value: "",
//       key: "",
//       },
//     ], 
//   skillsData:
//     [
//       {
//       value: "",
//       key: "",
//       },
//       {
//       value: "",
//       key: "",
//       },
//       {
//       value: "",
//       key: "",
//       },
//     ] 
// }

// localStorage.setItem("data", JSON.stringify(data))
  // console.log(data)