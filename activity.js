let login = sessionStorage.getItem('login');
let role = sessionStorage.getItem('role');
const logoutBtn = document.getElementById('logout')
const token = sessionStorage.getItem("token")
document.addEventListener("DOMContentLoaded", () => {


  // const dataInput = document.getElementById("dataInput");
  // const dataInputDescription = document.getElementById("dataInputDescription");1
  const addBtn = document.getElementById("add-btn");
  const modalbtn = document.getElementById("modal-btn");
  const table = document.getElementById("activity-table");
  const pagination = document.querySelector("ul.pagination");
  const searchInput = document.getElementById("searchInput");
  const sortToggle = document.getElementById("sorter");
  const username = sessionStorage.getItem('userkey');
  const dataInput = document.getElementById('activityName')
  const dataInputDescription = document.getElementById('activityDesc')
  const categorySelect = document.getElementById('categorySelect')
  const skillsContainer = document.getElementById('skillsContainer')
  const APIURL = `https://localhost:7289/api/Activity`;
  let currentPage = 1;
  const pageSize = 10;
  let sortAscending = undefined;

  async function getCategoryData() {
    try {
      const res = await fetch( `https://localhost:7289/api/Category/get`,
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
  async function getSkillData() {
    try {
      const res = await fetch( `https://localhost:7289/api/Skill/get`,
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
  async function getActivityData() {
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
  async function addActivityData(newActivity) {
    try {
      await fetch( APIURL,
        {
          method: 'POST',
          headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
          },
          body:  JSON.stringify(newActivity)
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
  async function updateActivityData(ActivityId, updatedActivity) {
  try {
      const response = await fetch(`${APIURL}/${ActivityId}`, 
        {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedActivity),
        }
      );
      if (!response.ok) throw new Error(`HTTP error! ${response.status}`);
      return await response.json();
    } catch (err) {
      console.error("Error updating user:", err);
      return null;
    }
  }
  async function deleteActivityData(ActivityId) {
  try {
    const response = await fetch(`${APIURL}/${ActivityId}`, 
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
    const storedData = await getActivityData();
    console.log(storedData);
    const searchVal = searchInput.value.trim().toLowerCase() || "";
    if (searchVal) {
      storedData = storedData.filter((item) => 
        item.activityName.toLowerCase().includes(searchVal)
      );
    }
    async function loadCategory() {
      const categories = await getCategoryData();
      categorySelect.innerHTML = '<option value="">Select a category</option>';
      
      categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.categoryId;
        option.textContent = cat.categoryName;
        categorySelect.appendChild(option);
      });
    }
    async function loadSkill() { 
      const skills = await getSkillData();
      const container = document.getElementById("skillsContainer");
      container.innerHTML = "";
      
      skills.forEach(skill => {
        const wrapper = document.createElement("div");
        wrapper.style.marginBottom = "4px";
        
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = skill.skillId;
        checkbox.id = `skill-${skill.skillId}`;
        
        const label = document.createElement("label");
        label.setAttribute("for", `skill-${skill.skillId}`);
        label.textContent = skill.skillName;
        
        wrapper.appendChild(checkbox);
        wrapper.appendChild(label);
        container.appendChild(wrapper);
      });
    }

    await loadCategory();
    await loadSkill();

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
    // renderPagination(totalPages);
  }

  function createRow(data) {
    const row = document.createElement("tr");

    const valueCell = document.createElement("td");
    valueCell.textContent = data.activityName;
    valueCell.className  = "list-group-item text-center";
    valueCell.dataset.key = data.activityId;

    const descCell = document.createElement("td");
    descCell.textContent = data.categoryName;
    descCell.classList.add("list-group-item-1");
    descCell.dataset.key = data.activityId;

    const skillCell = document.createElement("td");
    const skillNames = (data.skills || [])
      .map(s => s.skillName)
      .join(", ") || "None";
    skillCell.textContent = skillNames;
    skillCell.classList.add("list-group-item-1");
    skillCell.dataset.key = data.activityId;

    const btnCell = document.createElement("td");
    btnCell.className = "text-center";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-warning btn-sm me-2";
    editBtn.textContent = "Edit";
    editBtn.dataset.key = data.activityId;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger btn-sm";
    delBtn.textContent = "Delete";
    delBtn.dataset.key = data.activityId;

    btnCell.appendChild(editBtn);
    btnCell.appendChild(delBtn);

    row.appendChild(valueCell);
    row.appendChild(descCell);
    row.appendChild(skillCell);
    row.appendChild(btnCell);

    table.appendChild(row);
  }

  // function renderPagination(totalPages) {
  //   pagination.innerHTML = "";
  //   if (totalPages <= 1) return;

  //   for (let i = 1; i <= totalPages; i++) {
  //     const li = document.createElement("li");
  //     li.className = `page-item ${currentPage === i ? "active" : ""}`;
  //     li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
  //     li.addEventListener("click", (e) => {
  //       e.preventDefault();
  //       currentPage = i;
  //       loadData();
  //     });
  //     pagination.appendChild(li);
  //   }
  // }

  modalbtn.addEventListener("click", async () => {
    const modalTitle = document.getElementById("modalTitle");
    const saveBtn = document.getElementById("saveBtn");

    // modalTitle.textContent = "Add Activity";
    addBtn.textContent = "Add";
    addBtn.dataset.mode = "add";
    addBtn.dataset.id = "";

    // Clear form
    dataInput.value = "";
    dataInputDescription.value = "";
    categorySelect.value = "";
    document.querySelectorAll("#skillsContainer input[type='checkbox']").forEach(cb => cb.checked = false);

    // Show modal
    new bootstrap.Modal(document.getElementById("exampleModal")).show();
  });

  addBtn.addEventListener("click", async () => {
    const mode = event.target.dataset.mode;
    const id = event.target.dataset.id;
    const valName = dataInput.value.trim();
    const valDesc = dataInputDescription.value.trim();
    const selectedSkills = Array.from(document.querySelectorAll("#skillsContainer input[type='checkbox']:checked")).map(s => s.value);

    if (!valName || !valDesc) return alert("Enter all fields");

    const activity = {
      activityName: valName,
      activityDescription: valDesc,
      categoryId: categorySelect.value,
      skillIds: selectedSkills,
    };

    if (mode === "add") {
      await addActivityData(activity);
    } else if (mode === "edit") {
      await updateActivityData(id, activity);
    }

    bootstrap.Modal.getInstance(document.getElementById("exampleModal")).hide();
    loadData();
  });

  table.addEventListener("click", async (e) => {
    const activityId = e.target.dataset.key;
    if (!activityId) return;
    const storedData = await getActivityData();
    const itemIndex = storedData.findIndex((item) => item.activityId == activityId);
    if (itemIndex === -1) return;

    if (e.target.textContent === "Edit") {
      const activityId = e.target.dataset.key;
      const allActivities = await getActivityData();
      const activity = allActivities.find(a => a.activityId == activityId);
      if (!activity) return;

      const modalTitle = document.getElementById("modalTitle");
      const saveBtn = document.getElementById("add-btn");

      // modalTitle.textContent = "Edit Activity";  
      saveBtn.textContent = "Update";
      saveBtn.dataset.mode = "edit";
      saveBtn.dataset.id = activityId;

      // Prefill values
      dataInput.value = activity.activityName;
      dataInputDescription.value = activity.activityDescription;
      categorySelect.value = activity.categoryId;

      document.querySelectorAll("#skillsContainer input[type='checkbox']").forEach(cb => {
        cb.checked = activity.skills.some(s => s.skillId == cb.value);
      });

      new bootstrap.Modal(document.getElementById("exampleModal")).show();
    }

    if (e.target.textContent === "Delete") {
      console.log("delete")
      const activityId = e.target.dataset.key;
      if (confirm("Delete this activity?")) {
        const success = await deleteActivityData(activityId);
        if (success) {
          loadData(); 
        }
      }
    }

    if (e.target.classList.contains("list-group-item")) {
      alert(
        `Activity Name: ${storedData[itemIndex].activityName}\nActivity Description: ${storedData[itemIndex].activityDescription}`
      );
    }
  });

  loadData();
  });
  // searchInput.addEventListener("input", () => {
  //   currentPage = 1;
  //   loadData();
  // });

  // sortToggle.addEventListener("click", () => {
  //   sortAscending = !sortAscending;
  //   loadData();
  //   sortToggle.textContent = sortAscending
  //     ? "Activity Name \u2193"
  //     : "Activity Name \u2191";
  // });

  // idSortToggle.addEventListener("click", () => {
  //   idSortAscending = !idSortAscending;
  //   loadData();
  //   idSortToggle.textContent = idSortAscending
  //     ? "Key \u2193"
  //     : "Key \u2191";
  // });


  //   logoutBtn.addEventListener('click', () => {
  //   sessionStorage.removeItem('role');
  //   sessionStorage.removeItem('login');
  //   window.location.href = "/login.html"; 
  // }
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
