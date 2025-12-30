const UI = {
    dashBtn: document.querySelector("#dash"),
    editBtn: document.querySelector("#edit"),
    logoutBtn: document.querySelector("#logout"),
    deleteBtn: document.querySelector("#delete"),
    contentAreaDiv: document.querySelector(".contentArea"),
    dashDiv: document.querySelector(".dashboard"),
    editProfileDiv: document.querySelector(".editprofile"),
    logoutDiv: document.querySelector(".logout"),
    deleteDiv: document.querySelector(".delete"),
    Username: document.getElementById("name"),
    setName: document.getElementById("updateName"),
    setUsername: document.getElementById("updateUsername"),
    setOldpassword: document.getElementById("oldPassword"),
    setNewpassword: document.getElementById("updatePassword"),
    setEnrollment: document.getElementById("updateEnrollment"),
    updateBtn: document.getElementById("updatebtn"),
    setCourse: document.getElementById("updateCourse"),
    enrollBtn: document.getElementById("enroll"),
    title: document.getElementById("title")
}
async function setUsername() {
    const response = await fetch("/sauth/api/login")
    const data = await response.json()
    localStorage.setItem("student", JSON.stringify(data.student))
    const loggedUser = JSON.parse(localStorage.getItem("student"))
    UI.Username.textContent = loggedUser.username
    UI.title.textContent = loggedUser.username.toUpperCase() + "~ Student Portal"
}
function showDiv(toshowdiv) {
    const allPages = [UI.dashDiv, UI.editProfileDiv]
    allPages.forEach(page => { hideDivDisplay(page) })
    showDivDisplay(toshowdiv)
}
function hideDivDisplay(tohide) {
    tohide.style.display = "none"
}
function showDivDisplay(toshow) {
    toshow.style.display = "block"
}
function dashboard() {
    showDiv(UI.dashDiv)
    console.log("Showing dashboard now")
}
function editprofile() {
    showDiv(UI.editProfileDiv)
    profileStarter()
    console.log("Showing  editprofile page now")
}
function logout() {
    if (confirm("Are you sure want to leave this page?")) {
        UI.logoutDiv.style.cssText = `display:flex;animation: logout 500ms linear`
        localStorage.removeItem("student")
        UI.Username.textContent = "Null"
        setTimeout(() => {
            document.location = "/logout/student";
        }, 2000);
    }
}
function delprofile() {
    if (confirm("Sure? By Deleting the account you can't see your statistics!")) {
        fetch("/student/api/delete-account", {
            method: "POST"
        })
            .then(res => res.json())
            .then(data => {
                if (data.message) {
                    UI.deleteDiv.style.cssText = `display:flex;animation: logout 500ms linear`;
                    localStorage.removeItem("student");
                    setTimeout(() => {
                        document.location = "/sauth";
                    }, 2000);
                } else {
                    alert(data.error || "Error deleting account.");
                }
            })
            .catch(err => {
                console.error(err);
                alert("Something went wrong!");
            });
    }
}
function profileStarter() {
    const nameis = JSON.parse(localStorage.getItem("student"))
    UI.setName.value = nameis.name
    UI.setUsername.value = nameis.username
    UI.setOldpassword.value = nameis.password
    UI.setEnrollment.value = nameis.enrollment
    UI.setOldpassword.disabled = true
    return nameis
}
function profile() {
    const nameis = JSON.parse(localStorage.getItem("student")); 
    const pack = {
        user_id: nameis.id,
        name: UI.setName.value,
        username: UI.setUsername.value,
        password: UI.setNewpassword.value.trim() || UI.setOldpassword.value.trim(),
        enrollment: UI.setEnrollment.value.trim()
    };
    studentprofileApi(pack);
}

async function studentprofileApi(formData) {
    try {
        const response = await fetch("/student/api/edit-profile", {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        })
        console.log("Sended this data: ")
        console.log(formData)
        const result = await response.json()
        console.log(result)
        if (response.ok) {
            alert("Profile Data Updated!")
            localStorage.setItem("student", JSON.stringify(result.update_local));
            setUsername()
        }
        else {
            alert("Some Error Occured")
        }
    }
    catch (error) {
        console.error(error)
    }
}
document.addEventListener("DOMContentLoaded", async function () {
    setUsername(); 
    dashboard();   
    UI.updateBtn.addEventListener("click", function (e) {
        e.preventDefault();
        profile();
    })
});
UI.enrollBtn.addEventListener("click", async function (e) {
    e.preventDefault()
    const selectedCourseId = UI.setCourse.value;
    if (!selectedCourseId || selectedCourseId === 'Select your course') {
        alert("⚠️ Please select a Course.");
        return;
    }
    try {
        const response = await fetch("/student/api/enroll", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ course_id: selectedCourseId })
        })
        const data = await response.json()
        if (data.message) {
            alert("✅ " + data.message);
            UI.enrollBtn.disabled = true;
            UI.enrollBtn.textContent = "Already Enrolled";
            UI.enrollBtn.style.cssText = "background-color:black; color:whitesmoke;"
        } else {
            alert("❌ " + data.error);
        }
    }
    catch (error) {
        console.error(err);
        console.log(data.error)
        alert("❌ Something went wrong!");
    };
})
const studentInfo = []
async function fetchStudentDataApi() {
    try {
        studentInfo.length = 0//reset 
        const response = await fetch("/get_attendance")
        const data = await response.json()
        console.log(data)
        studentInfo.push(data)
    }
    catch (err) {
        console.log("Error")
    }
}
document.addEventListener("DOMContentLoaded", async function () {
    await fetchStudentDataApi()
    loadStudentReport(); 
})
function showing() {
    if (!studentInfo[0] || !studentInfo[0].data) {
        console.error("❌ studentInfo is not loaded properly");
        return;
    }
    console.log("every thing is working fine and smoothly!")
    studentInfo[0]['data'].forEach((every) => {
        console.log("Subject=\t" + every.subject)
        console.log("Teacher=\t" + every.teacher)
        console.log("Course=\t" + every.course)
        console.log("Semester=\t" + every.semester)
        console.log("Present Status\tAbsent Status\tLate Status")
        console.log(every.present_Percentage + "%\t" + every.absent_Percentage + "%/t" + every.late_Percentage + "%")
        console.log("DATE\tTIME")
        for (let i = 0; i < every.date.length; i++) {
            console.log(every.date[i] + "\t" + every.time[i])
        }
    })
}
async function loadStudentReport() { 
    try {
        studentInfo.length = 0
        const res = await fetch('/get_attendance');
        const data = await res.json();
        const container = document.getElementById('reportContainer');
        const marquee = document.getElementById('courseSemesterInfo');
        const header = document.getElementById("header");
        container.innerHTML = ''; 
        header.innerHTML = '';
        studentInfo.push(data)
        if (studentInfo.length > 0) {
            marquee.textContent = `Course: ${studentInfo[0]['data'][0].course}  Semester: ${studentInfo[0]['data'][0].semester}`;
        }
        let total_days = parseInt(data.this_total_present) + parseInt(data.this_total_absent) + parseInt(data.this_total_late)
        header.innerHTML = `
      <div id="cards">
      <h1>Presentee</h1>
      <h3>${data.this_total_present}<span> Days</span></h3>
  </div>
  <div id="cards">
      <h1>Absentee</h1>
      <h3>${data.this_total_absent}<span> Days</span></h3>
  </div>
  <div id="cards">
      <h1>Late</h1>
      <h3>${data.this_total_late}<span> Days</span></h3>
  </div>
  <div id="cards">
      <h1>Total Days</h1>
      <h3>${total_days}<span> Days</span></h3>
  </div>`
        studentInfo[0]['data'].forEach((record, index) => {
            const reportDiv = document.createElement('div');
            reportDiv.className = 'report';
            const heading = document.createElement('div');
heading.id = 'heading';
let headingHTML = `
  <span>Subject: ${record.subject}</span>
`;
reportDiv.appendChild(heading);
heading.innerHTML = headingHTML;
if (record.date.length === 0) {
    const noAttendanceMsg = document.createElement('div');
    noAttendanceMsg.style.margin = '10px 0';
    noAttendanceMsg.style.color = 'red';
    noAttendanceMsg.textContent = 'No Attendance marked for this subject';
    reportDiv.appendChild(noAttendanceMsg);
} else {
    headingHTML = `
  <span>Teacher: ${record.teacher}</span>
`;
    const table = document.createElement('table');
    table.innerHTML = `
      <tr>
        <th class="tableheading">S.No.</th>
        <th class="tableheading">Date</th>
        <th class="tableheading">Day</th>
        <th class="tableheading">Time</th>
        <th class="tableheading">Status</th>
      </tr>
    `;
    for (let i = 0; i < record.date.length; i++) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="S.No.">${i + 1}</td>
            <td data-label="Date">${record.date[i]}</td>
            <td data-label="Day">${record.day[i]}</td>
            <td data-label="Time">${record.time[i]}</td>
            <td data-label="Status">${record.status[i]}</td>
        `;
        table.appendChild(row);
    }
    reportDiv.appendChild(table);
}
container.appendChild(reportDiv);
        });
    } catch (err) {
        console.error("💥 Error loading student report:", err);
        UI.dashDiv.innerHTML='<div class="nocourse"></div> '
    }
}

