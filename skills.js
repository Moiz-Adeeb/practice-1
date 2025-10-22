let login = sessionStorage.getItem('login');
let role = sessionStorage.getItem('role');
const logoutBtn = document.getElementById('logout')
const token = sessionStorage.getItem("token")
document.addEventListener("DOMContentLoaded", () => {

  function getData() {
  const dataInput = document.getElementById("dataInput");
  const dataInputDescription = document.getElementById("dataInputDescription");
  const addBtn = document.getElementById("add-button");
  const table = document.getElementById("skill-table");
  const pagination = document.querySelector("ul.pagination");
  const searchInput = document.getElementById("searchInput");
  const sortToggle = document.getElementById("sorter");
  const username = sessionStorage.getItem('userkey');
  const APIURL = `https://localhost:7289/api/Skill`;
  let currentPage = 1;
  const pageSize = 10;
  let sortAscending = undefined;

  async function getSkillData() {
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
  async function addSkillData(newSkill) {
    try {
      await fetch( APIURL,
        {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
          },
          body:  JSON.stringify(newSkill)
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

  async function updateSkillData(SkillId, updatedSkill) {
  try {
      const response = await fetch(`${APIURL}/${SkillId}`, 
        {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedSkill),
        }
      );
      if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
      return await response.json();
    } catch (err) {
      console.error("Error updating user:", err);
      return null;
    }
  }

  async function deleteSkillData(SkillId) {
  try {
    const response = await fetch(`${APIURL}/${SkillId}`, 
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
    const storedData = await getSkillData();
    console.log(storedData);
    const searchVal = searchInput.value.trim().toLowerCase() || "";
    if (searchVal) {
      storedData = storedData.filter((item) => 
        item.skillName.toLowerCase().includes(searchVal)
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
    valueCell.textContent = data.skillName;
    valueCell.className  = "list-group-item text-center";
    valueCell.dataset.key = data.skillId;

    const descCell = document.createElement("td");
    descCell.textContent = data.skillDescription;
    descCell.classList.add("list-group-item-1");
    descCell.dataset.key = data.skillId;

    const btnCell = document.createElement("td");
    btnCell.className = "text-center";

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-warning btn-sm me-2";
    editBtn.textContent = "Edit";
    editBtn.dataset.key = data.skillId;

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger btn-sm";
    delBtn.textContent = "Delete";
    delBtn.dataset.key = data.skillId;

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
    if (!valName) return alert("Enter a skill name");
    if (!valDesc.trim()) return alert("Enter a skill description");
    if (valName.length > 50) return alert("Max 50 characters allowed");
    if (valDesc.length > 50) return alert("Max 50 characters allowed");
    let newSkill = { skillName: valName, skillDescription: valDesc};
    await addSkillData(newSkill)
    dataInput.value = "";
    dataInputDescription.value = "";
    loadData();
  });

  table.addEventListener("click", async (e) => {
    const skillId = e.target.dataset.key;
    if (!skillId) return;
    const storedData = await getSkillData();
    const itemIndex = storedData.findIndex((item) => item.skillId == skillId);
    if (itemIndex === -1) return;

    if (e.target.textContent === "Edit") {
      const skillId = e.target.dataset.key;
      const newName = prompt("Edit Skill Name:", storedData[itemIndex].skillName);
      const newDesc = prompt("Edit Skill Description:", storedData[itemIndex].skillDescription);
      if (newName && newName.trim() !== "" && newName.length <= 50) {
        let updatedSkill = {
          skillName: newName.trim(),
          skillDescription: newDesc
        };
        console.log(updatedSkill);
        await updateSkillData(skillId, updatedSkill);
        loadData()
      }
    }

    if (e.target.textContent === "Delete") {
      const skillId = e.target.dataset.key;
      if (confirm("Delete this skill?")) {
        const success = await deleteSkillData(skillId);
        if (success) {
          loadData(); 
        }
      }
    }

    if (e.target.classList.contains("list-group-item")) {
      alert(
        `Skill Name: ${storedData[itemIndex].skillName}\nSkill Description: ${storedData[itemIndex].skillDescription}`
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
      ? "Skill Name \u2193"
      : "Skill Name \u2191";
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