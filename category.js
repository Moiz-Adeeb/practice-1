let login = sessionStorage.getItem('login');
let role = sessionStorage.getItem('role');
const logoutBtn = document.getElementById('logout')
const token = sessionStorage.getItem("token")
document.addEventListener("DOMContentLoaded", () => {

  function getData() {
  const dataInput = document.getElementById("dataInput");
  const dataInputDescription = document.getElementById("dataInputDescription");
  const addBtn = document.getElementById("add-button");
  const table = document.getElementById("category-table");
  const pagination = document.querySelector("ul.pagination");
  const searchInput = document.getElementById("searchInput");
  const sortToggle = document.getElementById("sorter");
  const username = sessionStorage.getItem('userkey');
  const APIURL = `https://localhost:7289/api/Category`;
  let currentPage = 1;
  const pageSize = 10;
  let sortAscending = undefined;

  async function getCategoryData() {
    try {
      const res = await fetch( `${APIURL}/get`,
        {
          method: 'GET',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
           }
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
  async function addCategoryData(newCategory) {
    try {
      await fetch( APIURL,
        {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
          },
          body:  JSON.stringify(newCategory)
        }
      )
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

  async function updateCategoryData(CategoryId, updatedCategory) {
  try {
      const response = await fetch(`${APIURL}/${CategoryId}`, 
        {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedCategory),
        }
      );
      if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
      return await response.json();
    } catch (err) {
      console.error("Error updating user:", err);
      return null;
    }
  }

  async function deleteCategoryData(CategoryId) {
  try {
    const response = await fetch(`${APIURL}/${CategoryId}`, 
      {
        method: "DELETE",
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
           }
      }
    );
    if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
    return true;
  } catch (err) {
    console.error("Error deleting user:", err);
    return false;
  }
  }

  async function loadData() {
    table.innerHTML = "";
    const storedData = await getCategoryData();
    console.log(storedData);
    const searchVal = searchInput.value.trim().toLowerCase() || "";
    if (searchVal) {
      storedData = storedData.filter((item) => 
        item.categoryName.toLowerCase().includes(searchVal)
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
    pageData.forEach((item) => createRow(item));
    renderPagination(totalPages);
  }

  function createRow(data) {
    const row = document.createElement("tr");

    const valueCell = document.createElement("td");
    valueCell.textContent = data.categoryName;
    valueCell.className  = "list-group-item text-center";
    valueCell.dataset.key = data.categoryId;

    const descCell = document.createElement("td");
    descCell.textContent = data.categoryDescription;
    descCell.classList.add("list-group-item-1");
    descCell.dataset.key = data.categoryId;

    const btnCell = document.createElement("td");
    btnCell.className = "text-center";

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

    row.appendChild(valueCell);
    row.appendChild(descCell);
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
    const valName = dataInput.value.trim();
    const valDesc = dataInputDescription.value;
    if (!valName) return alert("Enter a category name");
    if (!valDesc.trim()) return alert("Enter a category description");
    if (valName.length > 50) return alert("Max 50 characters allowed");
    if (valDesc.length > 50) return alert("Max 50 characters allowed");
    let newCategory = { categoryName: valName, categoryDescription: valDesc};
    await addCategoryData(newCategory)
    dataInput.value = "";
    dataInputDescription.value = "";
    loadData();
  });

  table.addEventListener("click", async (e) => {
    const categoryId = e.target.dataset.key;
    if (!categoryId) return;
    const storedData = await getCategoryData();
    const itemIndex = storedData.findIndex((item) => item.categoryId == categoryId);
    if (itemIndex === -1) return;

    if (e.target.textContent === "Edit") {
      const categoryId = e.target.dataset.key;
      const newName = prompt("Edit Category Name:", storedData[itemIndex].categoryName);
      const newDesc = prompt("Edit Category Description:", storedData[itemIndex].categoryDescription);
      if (newName && newName.trim() !== "" && newName.length <= 50) {
        let updatedCategory = {
          categoryName: newName.trim(),
          categoryDescription: newDesc
        };
        console.log(updatedCategory);
        await updateCategoryData(categoryId, updatedCategory);
        loadData()
      }
    }

    if (e.target.textContent === "Delete") {
      const categoryId = e.target.dataset.key;
      if (confirm("Delete this category?")) {
        const success = await deleteCategoryData(categoryId);
        if (success) {
          loadData(); 
        }
      }
    }

    if (e.target.classList.contains("list-group-item")) {
      alert(
        `Category Name: ${storedData[itemIndex].categoryName}\nCategory Description: ${storedData[itemIndex].categoryDescription}`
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
}); getData();

  // if (login === "true") {
  //    if (role === "user") {
  //       getData()
  //   } else {
  //       alert("You are not an admin")
  //       window.location.href = "/admin/admin.html"; 
  //   }
  // } else {
  //   const myModalElement = document.getElementById('myModal');
  //   const myModal = new bootstrap.Modal(myModalElement);
  //   myModal.toggle();
  // }
});