let login = sessionStorage.getItem('login');
let role = sessionStorage.getItem('role');
const logoutBtn = document.getElementById('logout')
document.addEventListener("DOMContentLoaded", () => {
    const catsChart = document.getElementById("catsChart");
    const skillsChart = document.getElementById("skillsChart");
    
    let username = sessionStorage.getItem("userkey")
    let catData = JSON.parse(localStorage.getItem("categoryData")) || [];
    let catsData = catData.filter(user => user.user === username)
    let skillData = JSON.parse(localStorage.getItem("skillData")) || [];
    let skillsData = skillData.filter(user => user.user === username)
    let activityData = JSON.parse(localStorage.getItem("activityData")) || [];
    let activitiesData = activityData.filter(user => user.user === username)

    function getData() {

    const getLocalData = (fetch) => {
        let arr = []
        for (const element of fetch) {
            arr.push(element)
        }
        return arr;
    }

    const getName = (arr) => {
        let ret = []
        arr.forEach(element => {
            ret.push(element.value)
        })
        return ret
    }

    const getCategoryCounting = (fetch) => {
        const data = getLocalData(fetch)
        let arr = []
        data.forEach(element => {
            let count = 0;  
            activitiesData.forEach( item => {
                if (item.categoryKey == element.key) {
                    count++;
                }
            });
            arr.push(count)
        });
        return arr;
    }
    const getSkillCounting = (fetch) => {
        const data = getLocalData(fetch)
        let arr = []
        data.forEach(element => {
            let count = 0;  
            activitiesData.forEach( item => {
                item.skills.forEach( skill => {
                    if (skill == element.key) {
                        count++;
                    }
                })
            });
            arr.push(count)
        });
        return arr;
    }

    let categories = getLocalData(catsData)
    let skills = getLocalData(skillsData)
    // let acts = getLocalData(activitiesData)

    // console.log(categories)
    // console.log(skills)
    // console.log(acts)
    // console.log(getCategoryCounting(categories))
    // console.log(getSkillCounting(skills))
    // console.log(getName(categories))
    // console.log(getName(skills))
    
    let d = [40, 20, 30, 10]
    
    new Chart(catsChart, {
        type: "pie", 
        data: {
            labels: getName(categories),
            datasets: [
                {
                    label: "Reports",
                    data: getCategoryCounting(categories)
                },
            ]
        }
    });

    new Chart(skillsChart, {
        type: "bar", 
        data: {
            labels: getName(skills),
            datasets: [
                {
                    label: "Skills Data",
                    data: getSkillCounting(skills)
                },
            ]
        }
    });
}

  logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('role');
  sessionStorage.removeItem('login');
  window.location.href = "/login.html"; 
})

  if (login === "true") {
     if (role === "user") {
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