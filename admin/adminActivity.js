document.addEventListener("DOMContentLoaded", () => {
  let login = sessionStorage.getItem('login');
  let role = sessionStorage.getItem('role');
  const logoutBtn = document.getElementById('logout')

  function getData() {
  const activityNameInput = document.getElementById("activityName");
  const categorySelect = document.getElementById("categorySelect");
  const skillsContainer = document.getElementById("skillsContainer");
  const addBtn = document.getElementById("add-activity-btn");
  const tableBody = document.getElementById("activity-table");
  const searchInput = document.getElementById("searchInput");
  const sortToggle = document.getElementById("sortActivityName");
  const idSortToggle = document.getElementById("sortActivityId");
  const openModal = document.getElementById('open-modal')
  const modal = document.getElementById('exampleModal')
  const myModal = new bootstrap.Modal(modal);
  let username = sessionStorage.getItem("userkey")
  
  let searchVal = "";
  let sortAscending = undefined;
  let idSortAscending = undefined;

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
  async function getSkillsData() {
    try {
      const res = await fetch(`https://localhost:7245/api/SkillsData/all`);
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
  async function getActivitiesData() {
    try {
      const res = await fetch(`https://localhost:7245/api/ActivityData/all`);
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
  const getCategories = async () => {
    let data = await getCategoryData();
    return data;
  }
  const getSkills = async () =>{  
    let data = await getSkillsData();
    return data;
  } 
  const getActivities = async () => {
    let data = await getActivitiesData();
    return data; 
  }

  const getUsers = async () => {
    let data = await getUserData();
    return data;
  }

  async function populateCategories() {
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    const cats = await getCategories();
    cats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = String(cat.catgegoryId);
      opt.textContent = cat.categoryName;
      categorySelect.appendChild(opt);
    });
  }

  async function populateSkills() {
    skillsContainer.innerHTML = "";
    const skills = await getSkills();
    if (skills.length === 0) {
      skillsContainer.innerHTML =
        '<span class="text-muted">No skills available</span>';
      return;
    }
    skills.forEach((sk) => {
      const wrap = document.createElement("div");
      wrap.className = "form-check me-3";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "form-check-input";
      cb.id = `skill-${sk.skillId}`;
      cb.value = String(sk.skillId);

      const label = document.createElement("label");
      label.className = "form-check-label";
      label.setAttribute("for", cb.id);
      label.textContent = sk.skillName;

      wrap.appendChild(cb);
      wrap.appendChild(label);
      skillsContainer.appendChild(wrap);
    });
  }
  async function removeOrphanActivities() {
    let cats = await getCategories();
    cats = cats.map((c) => String(c.catgegoryId));
    let acts = await getActivities();
    // const filtered = acts.filter((a) => cats.includes(String(a.categoryKey)));
    // if (filtered.length !== acts.length) {
    //   saveActivities(filtered);
    // }
  }
  async function categoryNameFor(key) {
    let cat = await getCategories();
    cat = cat.find((c) => String(c.categoryId) === String(key));
    return cat ? cat.categoryName : "Deleted Category";
  }
  async function skillNamesFor(key) {
    const skills =  await getSkills();
    const skillMap = new Map(skills.map((s) => [String(s.skillId), s.skillName]));
    return (key || []).map((s) => {
      const m = skillMap.get(String(s));
      return m || String(s);
    });
  }
  async function userNameFor(key) {
    let user = await getUsers();
    user = user.find((u) => String(u.userId) === String(key));
    return user ? user.userName : "No User Found"
  }

  async function renderTable() {
    tableBody.innerHTML = "";
    let acts = await getActivitiesData();
    acts = acts.filter((a) =>
      (a.activityName || "").toLowerCase().includes(searchVal) || (categoryNameFor(a.categoryId) || "").toLowerCase().includes(searchVal)
    );

    if (sortAscending) {
      acts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortAscending === false) {
      acts.sort((b, a) => a.name.localeCompare(b.name));
    }

    if (idSortAscending) {
      acts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortAscending === false) {
      acts.sort((b, a) => a.name.localeCompare(b.name));
    }

    await acts.forEach(async (act) => {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = await userNameFor(act.userId);

      const tdName = document.createElement("td");
      tdName.textContent = act.activityName;

      const tdCat = document.createElement("td");
      tdCat.textContent = await categoryNameFor(act.categoryId);

      const tdSkills = document.createElement("td");
      tdSkills.textContent = (await skillNamesFor(act.skillsId)).join(", ");

      const tdActions = document.createElement("td");
      const editBtn = document.createElement("button");
      editBtn.className = "btn btn-warning btn-sm me-1";
      editBtn.textContent = "Edit";
      editBtn.dataset.id = act.id;

      const delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = "Delete";
      delBtn.dataset.id = act.id;

      tdActions.appendChild(editBtn);
      tdActions.appendChild(delBtn);

      tr.appendChild(tdId);
      tr.appendChild(tdName);
      tr.appendChild(tdCat);
      tr.appendChild(tdSkills);
      tr.appendChild(tdActions);

      tableBody.appendChild(tr);
    });
  }

  function resetForm() {
    activityNameInput.value = "";
    categorySelect.value = "";
    skillsContainer
      .querySelectorAll("input[type=checkbox]")
      .forEach((cb) => (cb.checked = false));
    addBtn.textContent = "Add";
    delete addBtn.dataset.editingId;
  }

  addBtn.addEventListener("click", () => {
    const name = activityNameInput.value.trim();
    const categoryKey = categorySelect.value;
    const selectedSkillKeys = Array.from(
      skillsContainer.querySelectorAll("input[type=checkbox]:checked")
    ).map((cb) => cb.value);

    if (!name) return alert("Please enter activity name");
    if (!categoryKey) return alert("Please select a category");
    if (selectedSkillKeys.length === 0)
      return alert("Please select at least one skill");

    let acts = getActivities()
    if (addBtn.dataset.editingId) {
      const id = addBtn.dataset.editingId;
      const idx = acts.findIndex((a) => String(a.id) === String(id));
      if (idx !== -1) {
        acts[idx] = {
          ...acts[idx],
          name,
          categoryKey: String(categoryKey),
          skills: selectedSkillKeys,
          user: username
        };
        localStorage.setItem("activityData", JSON.stringify(acts))
      }
    } else {
      acts.push({
        id: Date.now().toString(),
        name,
        categoryKey: String(categoryKey),
        skills: selectedSkillKeys,
        user: username
      });
      localStorage.setItem("activityData", JSON.stringify(acts))
    }

    resetForm();
    renderTable();
  });

  tableBody.addEventListener("click", (e) => {
    const id = e.target.dataset.id;
    if (!id) return;

    let acts = getActivities();
    const idx = acts.findIndex((a) => String(a.id) === String(id));
    if (idx === -1) return;

    if (e.target.textContent === "Delete") {
      if (confirm("Delete this activity?")) {
        acts.splice(idx, 1);
        localStorage.setItem("activityData", JSON.stringify(acts))
        renderTable();
        resetForm();
      }
      return;
    }

    if (e.target.textContent === "Edit") {
      myModal.show()
      const act = acts[idx];
      activityNameInput.value = act.name;
      categorySelect.value = String(act.categoryKey);
      const selected = new Set((act.skills || []).map(String));
      skillsContainer.querySelectorAll("input[type=checkbox]").forEach((cb) => {
        cb.checked = selected.has(String(cb.value));
      });
      addBtn.textContent = "Update";
      addBtn.dataset.editingId = act.id;
      return;
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "categoryData") {
      removeOrphanActivities();
      populateCategories();
      renderTable();
    }
    if (e.key === "skillsData") {
      populateSkills();
      renderTable();
    }
  });

  searchInput.addEventListener("input", () => {
    searchVal = searchInput.value.trim().toLowerCase();
    renderTable();
  });

  sortToggle.addEventListener("click", () => {
    sortAscending = !sortAscending;
    renderTable();
    sortToggle.textContent =
      sortAscending === undefined
        ? "Activity Name"
        : sortAscending
        ? "Activity Name ↓"
        : "Activity Name ↑";
  });
  
  idSortToggle.addEventListener("click", () => {
    idSortAscending = !idSortAscending;
    renderTable();
    idSortToggle.textContent =
      idSortAscending === undefined
        ? "Activity Name"
        : idSortAscending
        ? "ID ↓"
        : "ID ↑";
  });

  populateCategories();
  populateSkills();
  removeOrphanActivities();
  renderTable();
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