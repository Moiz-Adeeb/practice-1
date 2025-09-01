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
  const getCategories = () => {
    let data = JSON.parse(localStorage.getItem("categoryData")) || [];
    // storedData = data.filter(user => user.user === username)
    // console.log(storedData)
    return data
  }
  const getSkills = () =>{  
    let data = JSON.parse(localStorage.getItem("skillData")) || [];
    // storedData = data.filter(user => user.user === username)
    // console.log(storedData)
    return data
  } 
  const getActivities = () => {
    let data = JSON.parse(localStorage.getItem("activityData")) || [];
    // storedData = data.filter(user => user.user === username)
    // console.log(data)
    return data   
  }

  const getUsers = () => {
    let data = JSON.parse(localStorage.getItem("data")) || [];
    return data
  }

  function populateCategories() {
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    const cats = getCategories();
    cats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = String(cat.key);
      opt.textContent = cat.value;
      categorySelect.appendChild(opt);
    });
  }

  function populateSkills() {
    skillsContainer.innerHTML = "";
    const skills = getSkills();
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
      cb.id = `skill-${sk.key}`;
      cb.value = String(sk.key);

      const label = document.createElement("label");
      label.className = "form-check-label";
      label.setAttribute("for", cb.id);
      label.textContent = sk.value;

      wrap.appendChild(cb);
      wrap.appendChild(label);
      skillsContainer.appendChild(wrap);
    });
  }

  function removeOrphanActivities() {
    const cats = getCategories().map((c) => String(c.key));
    let acts = getActivities();
    // const filtered = acts.filter((a) => cats.includes(String(a.categoryKey)));
    // if (filtered.length !== acts.length) {
    //   saveActivities(filtered);
    // }
  }

  function categoryNameFor(key) {
    const cat = getCategories().find((c) => String(c.key) === String(key));
    return cat ? cat.value : "Deleted Category";
  }

  function skillNamesFor(skillKeysOrNames) {
    const skills = getSkills();
    const skillMap = new Map(skills.map((s) => [String(s.key), s.value]));
    return (skillKeysOrNames || []).map((s) => {
      const m = skillMap.get(String(s));
      return m || String(s);
    });
  }

  function userNameFor(key) {
    const user = getUsers().find((u) => String(u.key) === String(key));
    return user ? user.username : "No User Found"
  }

  function renderTable() {
    tableBody.innerHTML = "";
    let acts = JSON.parse(localStorage.getItem("activityData")) || [];
    // let acts = storedData.filter(user => user.user === username)
    acts = acts.filter((a) =>
      (a.name || "").toLowerCase().includes(searchVal) || (categoryNameFor(a.categoryKey) || "").toLowerCase().includes(searchVal)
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

    acts.forEach((act) => {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = userNameFor(act.user);

      const tdName = document.createElement("td");
      tdName.textContent = act.name;

      const tdCat = document.createElement("td");
      tdCat.textContent = categoryNameFor(act.categoryKey);

      const tdSkills = document.createElement("td");
      tdSkills.textContent = skillNamesFor(act.skills).join(", ");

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