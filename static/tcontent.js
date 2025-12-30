const manageStudentsBtn = document.querySelector("#manageStudentBtn");
const takeAttendanceBtn = document.querySelector("#takeAttendanceBtn");
const editProfile = document.querySelector("#editProfile")
const manageClassBtn = document.querySelector("#manageClasses")
const logoutBtn = document.querySelector("#logout")
const manageStudentsDiv = document.querySelector(".managestudents");
const classesDiv = document.querySelector(".classes");
const editProfileDiv = document.querySelector(".editprofile")
const manageClasseDiv = document.querySelector(".manageclass")
const manageClassUi = {
    addContainer: document.querySelector("#add"),
    removeContainer: document.querySelector("#remove"),
    existingContainer: document.querySelector("#existing"),
    existBox: document.querySelector(".existing-box")
}
const addUi = {
    addBox: document.querySelector(".add-box"),
    course: document.querySelector("#new-course"),
    semester: document.querySelector("#new-semester"),
    hod: document.querySelector("#new-hod"),
    number_of_subject: document.querySelector("#numberofsubject"),
    save: document.querySelector("#save"),
}
const removeUi = {
    box: document.querySelector(".box"),
    class: document.querySelectorAll("#class"),
    removeButton: document.querySelectorAll("#removebutton")
}
const commonUi = {
    exCourse: document.querySelector("#excourse"),
    exSem: document.querySelector("#exsem"),
    exStudent: document.querySelector("#exstudent"),
    exHod: document.querySelector("#exhod"),
}
const edit={
    form:document.getElementById("editing-profile-form"),
    name:document.getElementById("tname"),
    username:document.getElementById("tuname"),
    oldpassword:document.getElementById("oldpassword"),
    newpassword:document.getElementById("password"),
    department:document.getElementById("department"),
    save:document.getElementById("applyEdit")
}
document.addEventListener("DOMContentLoaded",function(){
    showManageStudentPage()
    setUsername()
    show();
loadCourseApi(); 
})
function showManageClassPage(flag) {
console.log("course manage ka page load ho raha")
    hideDivDisplay(manageStudentsDiv)
    hideDivDisplay(classesDiv)
        hideDivDisplay(fillClassDetails)
        hideDivDisplay(editProfileDiv)
        showDivDisplay(manageClasseDiv)
        if (flag==1){
            setTimeout(()=>{
                alert("No class founded, please make a new one! to see Manage Student Section☺")
            }, 700    )
        }
    }
    function showEditProfilePage() {
        console.log("hey you Want to Edit the profile!")
        hideDivDisplay(manageStudentsDiv)
        hideDivDisplay(classesDiv)
        hideDivDisplay(fillClassDetails)
        hideDivDisplay(manageClasseDiv)
        showDivDisplay(editProfileDiv)
        profileStarter()
        edit.save.addEventListener("click",function(e){
            e.preventDefault()
            profile()
        })
    }
    function showManageStudentPage() {
        console.log("hey you want to manage the students")
        hideDivDisplay(editProfileDiv)
        hideDivDisplay(classesDiv)
        hideDivDisplay(fillClassDetails)
        hideDivDisplay(manageClasseDiv)
        showDivDisplay(manageStudentsDiv)
        api_manageCard()
    }
  function showAttendancePage() {
        console.log("hey you want to take attendance huuh")
        hideDivDisplay(manageStudentsDiv)
        hideDivDisplay(editProfileDiv)
        hideDivDisplay(fillClassDetails)
        hideDivDisplay(manageClasseDiv)
        showDivDisplay(classesDiv)
         console.log("ye courses list of object jab attendance page pe tum aye:",courses)
        generateClassCard(courses)
    }
    function showLogoutPage() {
        alert("Come Back Soon!")
        console.log("redirecting to teacher's login page ")
        localStorage.removeItem("user")
        document.getElementById("getusername").textContent=""
        setTimeout(() => {
            document.location = "/logout/teacher";
        }, 1000);
    }
    function showAlert() {
        alert("Account Deleted!")
        setTimeout((hello) => {
            document.location = "/"
            console.log(hello)
        }, 800);
    }
    function showDivDisplay(divName) {
        divName.style.display = 'block'
    }
    function hideDivDisplay(divName) {
        divName.style.display = 'none'
    }
    function attendanceBackButton() {
        const goback = document.getElementById("back")
        goback.addEventListener("click", function () {
            fillClassDetails.innerHTML = ''
            classes.style.display = "block"
            console.log("clicked on back ")
        })
    }
    function setUsername(){
        if (!localStorage.getItem("user")){
            document.location="/tauth"
        }
        else{
            const getuser=document.getElementById("getusername")
            const title=document.getElementById("title")
            const nameis=JSON.parse(localStorage.getItem("user"))
            getuser.textContent=nameis.username
            title.textContent="Teacher Portal ~"+nameis.username.toUpperCase()
        }
    }
    async function doneButton(attendance_data) {
        const donebtn = document.getElementById("submitall");
        const donemsg = document.createElement("div");
        donemsg.classList.add("submitted");
        donemsg.innerText = "Attendance Captured Successfully!";
        fillClassDetails.appendChild(donemsg);
    await markAttendanceApi(attendance_data)
        attendance_data.length = 0;  // reset after submission is confirmed
        donemsg.style.cssText = "animation: showmsg 1s ease-in-out";
        setTimeout(() => {
            fillClassDetails.removeChild(donemsg);
            fillClassDetails.innerHTML = '';
            classes.style.display = "block";
        }, 990);
    }
    const classes = document.querySelector(".classes")
    function generateClassCard(courses_info) {
        const classes = document.querySelector(".classes");
        let teacher=store()
        const matchingCourses = courses_info.filter(data => data.thisSubject === teacher.expertise);
        if (matchingCourses.length > 0) {
            classes.innerHTML = `
                <h1 class="heading"> Select Your Class</h1>
                <div class="grid-box"></div>
            `;
            const gridBox = document.querySelector(".grid-box");
            let teacher = store();
            matchingCourses.forEach((data) => {
                gridBox.innerHTML += `
                    <div class="classCard" data-course-id=${data.id}>
                        <h2>Course: <span id="course">${data.course}</span> </h2>
                        <h2>HOD: <span id="hod">${data.hod}</span></h2>
                        <h2>Semester: <span id="sem">${data.semester}</span></h2>
                        <h2>Subject: <span id="paper">${data.thisSubject}</span></h2>
                        <h2>Total Subjects: <span id="paper">${data.nsubject}</span></h2>
                        <div class="selected">Attendance</div>
                    </div>`;
            });
            const selectbtn = document.querySelectorAll(".selected");
            selectbtn.forEach((btn, btnIndex) => {
                btn.addEventListener("click", async function () {
                    const parentCard = this.closest('.classCard');
                    const courseId = parentCard.getAttribute('data-course-id');
                    alert("course_id=" + courseId);
                    console.log("Course id=" + courseId);
                    await courseStudentsListApi(courseId);
                    fillClassDetails.style.display = "block";
                    classes.style.display = 'none';
                    let teacher = store();
                    fillClassDetails.innerHTML = `
                        <h1 class="heading">Attendance Sheet</h1>
                        <div id="class-details">
                            <h2>Course: <span id="course">${matchingCourses[btnIndex].course}</span></h2>
                            <h2>Subject: <span id="paper">${matchingCourses[btnIndex].thisSubject}</span></h2>
                            <h2>Total Students: <span id="studentcount">${cards.length}</span></h2>
                        </div>
                        <br>
                        <div id="class-details" style="background-color:orangered;">
                            <h3>Enrollment Number</h3>
                            <h3>Full Name</h3>
                            <h3>Present Status</h3>
                            <h3>Absent Status</h3>
                            <h3>Late Status</h3>
                        </div>
                        <div id="sheet"></div>
                        <div id="submitall" onclick="sendAttendanceData()"> Done </div>
                        <div id="back"> Go Back </div>
                    `;
                    attendanceBackButton();
                    if (cards.length > 0) {
                        alert("Welcome! sir ");
                        loadStudents();
                        let actnBtn = document.querySelectorAll(".btn");
                        actnBtn.forEach((a, index) => {
                            actnBtn[index].addEventListener("click", function () {
                                actnBtn[index].classList.add("btnactive");
                            });
                        });
                        attendanceBackButton();
                    } else {
                        alert("Oops! Not today☻");
                    }
                });
            });
        } else {
            alert("course nhi add hai");
            classes.innerHTML = `
                <div class="nocourse" style="margin:20% 0;"> No Course Exist!<br>Go Create New Course First!</div>
            `;
        }
    }
const cards=[]
async function courseStudentsListApi(course_id){
    const response = await fetch(`/get_students/${course_id}`);
    const data=await response.json()
    cards.length=0
    console.log(`route="/get_students/${course_id} runned "`)
    if (data.db){alert(data.db)
    }
    else{
    data.forEach(student=>{
        cards.push(student)
    })
        }
}
const fillClassDetails = document.querySelector(".fillclassdetails")
function loadStudents(){
     const fillSheetDetails = document.querySelector("#sheet");
    fillSheetDetails.innerHTML = "";
    if (cards.length === 0) return 0;
    else{
    console.log("Students Loaded and Ready for Attendance")
    cards.forEach(record => {
        fillSheetDetails.innerHTML += `
            <div class="student-row" data-id="${record.id}">
                <div id="details">
                    <h3>${record.enrollment}</h3>
                    <h3>${record.name}</h3>
                </div>
                <div id="actionbtns">
                    <h3 class="btn" id="present"></h3>
                    <h3 class="btn" id="absent"></h3>
                    <h3 class="btn" id="late"></h3>
                </div>
                    </div>
                    `;
                });
                statusButtons()
            }
}
function statusButtons() {
    const btns = {
        present: document.querySelectorAll("#present"),
        absent: document.querySelectorAll("#absent"),
        late: document.querySelectorAll("#late")
    };
    btns.present.forEach((present, index) => {
        present.addEventListener("click", function() {
            resetAllButtons(index);
            present.classList.add("btnactive");
            present.innerHTML = "&#10004;"; 
        });
    });
    btns.absent.forEach((absent, index) => {
        absent.addEventListener("click", function() {
            resetAllButtons(index); 
            absent.classList.add("btnactive");
            absent.innerHTML = "&#10004;"; 
        });
    });
    btns.late.forEach((late, index) => {
        late.addEventListener("click", function() {
            resetAllButtons(index);
            late.classList.add("btnactive");
            late.innerHTML = "&#10004;"; 
        });
    });
    function resetAllButtons(index) {
        btns.present[index].classList.remove("btnactive");
        btns.absent[index].classList.remove("btnactive");
        btns.late[index].classList.remove("btnactive");
        btns.present[index].innerHTML = "";
        btns.absent[index].innerHTML = "";
        btns.late[index].innerHTML = "";
    }
}
function sendAttendanceData() {
    const attendanceData = [];
    const allRows = document.querySelectorAll(".student-row");
    allRows.forEach(row => {
        const studentId = row.getAttribute("data-id");
        const present = row.querySelector("#present");
        const absent = row.querySelector("#absent");
        const late = row.querySelector("#late");
        let status = null;
        if (present.classList.contains("btnactive")) {
            status = "Present";
        } else if (absent.classList.contains("btnactive")) {
            status = "Absent";
        } else if (late.classList.contains("btnactive")) {
            status = "Late";
        }
        if (status !== null) {
            attendanceData.push({
                student_id: parseInt(studentId),
                status: status
            });
        }
    });
    if (attendanceData.length === 0) {
        alert("No attendance marked!");
        return;
    }
    console.log("sending to backend: ", attendanceData);
    doneButton(attendanceData); 
}
async function markAttendanceApi(attendance_data){
    try {
        const teacher = store();
        const courseId = document.querySelector(".classCard[data-course-id]")?.getAttribute("data-course-id");
        const res = await fetch("/teacher/api/mark_attendance", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                course_id: parseInt(courseId),
                subject: teacher.expertise,
                attendance: attendance_data
            })
        });
        const result = await res.json();
        if (result.message) {
            alert("Attendance submitted successfully!");
            console.log("After submitting attendance, data was:", attendance_data);
        } else {
            alert("Error: " + result.error);
        }
    } catch (err) {
        console.error("Error sending attendance:", err);
        alert("Something went wrong while submitting attendance.");
    }
}
const courses = []; // Empty array to store courses
const subjects=[]
addUi.number_of_subject.addEventListener("input",function(){
    const number=  parseInt(this.value)
    const dynamicadd=document.querySelector(".dynamicsubject")
    dynamicadd.innerHTML = "";
    if (isNaN(number) || number <= 0) return; 
    for (let i = 1; i <= number; i++) {
        const inputGroup = document.createElement("div");
        inputGroup.id="addclass"
        inputGroup.innerHTML = `
            <label >Subject ${i}:</label>
            <input type="text" id="subject${i}"  placeholder="Enter Subject ${i} Name" required>
        `;
        dynamicadd.appendChild(inputGroup);
    }
})
addUi.save.addEventListener("click", function () {
    console.log("Just clicked on the save button [add]");
    const  totalsub=parseInt(addUi.number_of_subject.value)
    for(let i=1;i<=totalsub;i++){
        subjects.push(document.getElementById(`subject${i}`).value)
    }
    if (!addUi.course.value || !addUi.semester.value || !addUi.hod.value || !addUi.number_of_subject.value) {
        alert("Course cannot be left blank!");
        return;
    }
    const courseExists = courses.some(courseObj =>
        courseObj.course === addUi.course.value &&
        courseObj.semester === parseInt(addUi.semester.value) &&
        courseObj.paper === addUi.number_of_subject.value
    );
    if (courseExists) {
        alert("Error: This course with the same semester and paper already exists!");
        return 0;
    }
    const send = toDict(addUi.course.value, addUi.semester.value, addUi.hod.value, addUi.number_of_subject.value);
    addCourseApi(send);
    resetAddCourse();
});
function resetAddCourse() {
    addUi.course.value = '';
    addUi.semester.value = '';
    addUi.hod.value = '';
    addUi.number_of_subject.value = '';
    subjects.length=0;
}
function toDict(course, semester, hod, paper) {
    return {
        ncourse: course,
        nsemester: semester,
        nhod: hod,
        npaper: paper,
        subject_list:subjects
    };
}
async function addCourseApi(formData) {
    try {
        const response = await fetch("/teacher/api/add-course", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
        });
        console.log("Sent the course request to server");
        const result = await response.json();
        if (!result) {
            alert("Error: Invalid response from server");
            return;
        }
        if (response.ok) {
            console.log(result);
            alert(result.message || "Course added successfully!");
            courses.push(result.course);
            show();
            loadCourseApi();
        } else {
            if (response.status === 409) { 
                alert("Error: This course with the same semester and paper already exists!");
            } else {
                alert(result.error || "Something went wrong.");
            }
        }
    } catch (error) {
        console.error("Error in addCourseApi:", error);
        alert("Failed to add course. Check console for details.");
    }
}
async function loadCourseApi()
 {
    try {
        const response = await fetch("/teacher/api/get-course");
        const data = await response.json();

        if (response.ok) {
            courses.length = 0; 
            courses.push(...data);
            show();
        }
    } catch (error) {
        console.error("Error fetching the courses:", error);
    }
}
function show() 
{
    if (courses.length !== 0) {// agar "courses" mein ek bhi object hai tb ye chale ga
        manageClassUi.existBox.innerHTML = '';
        removeUi.box.innerHTML = '';
        courses.forEach((courseObj, index) => {
            console.log("Data ka index :", index, "\n CourseObject= ", courseObj);
            let checkTeacher=store()
            if(courseObj.created_by == checkTeacher.teacher_name ){
            manageClassUi.existBox.innerHTML += `
                <div id="class" class="exist_course">
                    <p>Course: <span id="excourse">${courseObj.course}</span></p>
                    <p>Semester: <span id="exsem">${courseObj.semester}</span></p>
                    <p>Number of Subjects: <span id="expaper">${courseObj.nsubject}</span></p>
                    <p>HOD: <span id="exhod">${courseObj.hod}</span></p>
                </div>
            `;
            removeUi.box.innerHTML += `
                <div id="class">
                    <div id="removebutton">-</div>
                    <p>Course: <span id="excourse">${courseObj.course}</span></p>
                    <p>Semester: <span id="exsem">${courseObj.semester}</span></p>
                    <p>Number of Subjects: <span id="expaper">${courseObj.nsubject}</span></p>
                    <p>HOD: <span id="exhod">${courseObj.hod}</span></p>
                </div>
            `;
            removeClass()
            }
            else{
                manageClassUi.existBox.innerHTML += `
                <div id="class" class="exist_course">
                    <p>Course: <span id="excourse">${courseObj.course}</span></p>
                    <p>Semester: <span id="exsem">${courseObj.semester}</span></p>
                    <p>Number of Subjects: <span id="expaper">${courseObj.nsubject}</span></p>
                    <p>Created-By: <span id="expaper">${courseObj.created_by}</span></p>
                    <p>HOD: <span id="exhod">${courseObj.hod}</span></p>
                    </div>
                    `;
                    removeUi.box.innerHTML += `
                    <div id="class">
                    <p>Course: <span id="excourse">${courseObj.course}</span></p>
                    <p>Semester: <span id="exsem">${courseObj.semester}</span></p>
                    <p>Number of Subjects: <span id="expaper">${courseObj.nsubject}</span></p>
                    <p>Created-By: <span id="expaper">${courseObj.created_by}</span></p>
                    <p>HOD: <span id="exhod">${courseObj.hod}</span></p>
                </div>
            `;
            removeClass()
            }
        });
    } else 
    {
        manageClassUi.existBox.innerHTML = `<div class="nocourse">No Course Added Yet!</div>`;
        removeUi.box.innerHTML = `<div class="nocourse">Nothing to Delete here!</div>`;
    }
}
function removeClass() {
    const box = document.querySelector(".box");
    const exbox = document.querySelector(".existing-box");
    box.addEventListener("click", (event) => {
        if (!event.target.matches("#removebutton")) return; 
        const courseDiv = event.target.closest("#class");
        const existingCourseDiv = document.querySelector(`.exist_course[data-id="${courseDiv.dataset.id}"]`);
        if (!courseDiv) return;
        const courseName = courseDiv.querySelector("#excourse").innerText;
        const semester = courseDiv.querySelector("#exsem").innerText;
        const nsubject = courseDiv.querySelector("#expaper").innerText;
        console.log(`Deleting: ${courseName}, Semester: ${semester}, Total Subjects: ${nsubject}`);
        const index = courses.findIndex(
            (c) => c.course === courseName && c.semester == semester);
        if (index === -1) {
            console.warn("Course not found in array!");
            return;
        }
        if (!confirm(`${courseName} will be deleted!`)) return;
       courses.splice(index, 1);
  courseDiv.remove()
        if (existingCourseDiv) existingCourseDiv.remove();
        removeCourseApi(
            { course: courseName,
            semester: semester }
                        );
        if (courses.length === 0) {
            box.innerHTML = `<div class="nocourse">Kya bhai Kya delete krega</div>`;
            exbox.innerHTML = `<div class="nocourse">Add Course Now!</div>`;
        }
    });
}
async function removeCourseApi(formData){
    try {
        const response = await fetch("/teacher/api/delete-course", {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        console.log("Course deletion request sent to server");
        const result = await response.json();
        if (!result) {
            alert("Error: Invalid response from server");
            return;
        }
        if (response.ok) {
            alert(result.message || "Course removed successfully!");
        } else {
            alert(result.error || "Failed to remove course.");
        }
    } catch (error) {
        console.log("Error in removeCourseApi: ", error);
    }
}
function profileStarter(){
    const nameis=store()
    edit.name.value=nameis.teacher_name
    edit.username.value=nameis.username
    edit.oldpassword.value=nameis.password
    edit.department.value=nameis.department 
    edit.oldpassword.disabled=true
}
function store(){
    return JSON.parse(localStorage.getItem('user'))
}
function profile(){
    const nameis=store()
    const pack={
        user_id:nameis.id,
        name:edit.name.value.trim(),
        username:edit.username.value.trim(),
        password:edit.newpassword.value.trim() || edit.oldpassword.value.trim(),
        department:edit.department.value.trim()
    }
    profileApi(pack)
}
async function profileApi(formData){
    try {
        const response=await fetch("/teacher/api/edit-profile",{
            method:'POST',
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(formData)
        })
        console.log("Sended this data: ")
        console.log(formData)
        const result=await response.json()
        if (response.ok){
            alert("Profile Data Updated!")
            localStorage.setItem("user", JSON.stringify(result.update_local));
            setUsername()
        }
        else{
            alert("Some Error Occured")
        }
    }
    catch(error){
        console.error(error)
       }
}
const studentUi={
    courseDiv:document.querySelector(".course-div"),
    course:document.querySelectorAll(".course"),
    course_grid:document.querySelector("#course-grid"),
    course_studentDiv:document.querySelector("#course-student"),
    leftDiv:document.querySelector(".left"),
    details:document.querySelector("#details"),
    rightDiv:document.querySelector(".right"),
    statistics:document.querySelector("#stat"),
    studentsDiv:document.querySelector(".students"),
    slist:document.querySelector("#slist")
    }
const data_Student=[]
function generate_manageCard(){
 if(data_Student.length!=0){
    showDivDisplay(studentUi.courseDiv)
    hideDivDisplay(studentUi.course_studentDiv)
    alert("now generating the manageCard via generate_manageCard()")
    let courseheading=document.querySelector("#course-heading")
    courseheading.textContent="All Classes"
    courseheading.style.padding="20px 10px"
    studentUi.course_grid.innerHTML=``
    let teacher=store()
    data_Student.forEach((object)=>{
        if(teacher.expertise === object.thisSubject){
            studentUi.course_grid.innerHTML+=`
            <div class="course" data-course-id=${object.id}>
            <h1>Course: <span class="get-course">${object.course}</span></h1>
            <h3>Subjects: <span>${object.allsubjects}</h3>
            <h3>Semester: <span>${object.semester}</span>
            <h3>Head Of Department: <span>${object.hod}</span></h3>
            <h3>Created By: <span>${object.created_by}</span></h3>
            <h3>Total Subjects: <span>${object.nsubject}</span></h3>
            </div>
            `
        }
    })
 }
 else if (data_Student.length==0){
     studentUi.course_grid.innerHTML=``
    showManageClassPage(1)
}
}
async function api_manageCard(){
    data_Student.length=0
    try{
        const response=await fetch("/teacher/api/get-course")
        const data=await response.json()
        data_Student.push(...data)
        console.log("Data fetched by apiManageCard() is stored in data_Studnet list=> "+data_Student)
        generate_manageCard()
    }
    catch(error){
        console.log("Error from API "+error)
    }
}
function clickonstudentCard(){
    studentUi.course_grid.addEventListener("click", function(e){
        const courseCard = e.target.closest(".course");
        if(courseCard){
            let cardid = courseCard.getAttribute("data-course-id");
            alert("so this course id is = " + cardid);
            showDivDisplay(studentUi.course_studentDiv)
            hideDivDisplay(studentUi.courseDiv)
            get_allStudents(cardid)
        }
    });
}
clickonstudentCard()
const student_record=[]
async function get_allStudents(course_id){
    try{
        student_record.length=0;    
        const teacher=store()
        const response=await fetch('/api/get_allstudents',{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({"courseId":course_id,"ofsubject":teacher.expertise})
        })
        const data=await response.json()
        alert(data.message+" ☺ ")
        student_record.push(data.records)
        console.log("This is what we got from get_allStudents(): ",student_record)
        console.log("This is what we got from apiManageCard() : ",data_Student)
        showStudentsInfo(course_id)
    }
    catch(error){
        alert("got error saying: "+error)
    }
}
function showStudentsInfo(course_id){
    studentUi.details.innerHTML=''
    studentUi.studentsDiv.innerHTML = '';
    const fixbanner=document.createElement("div")
    fixbanner.classList.add("fixBanner")
    fixbanner.innerHTML=`
    <h3>Enrollment Number</h3>
                            <h3>Full Name</h3>
                            <h3>Present Status</h3>
                            <h3>Absent Status</h3>
                            <h3>Late Status</h3>
    `
    studentUi.studentsDiv.appendChild(fixbanner)
    const matchingCourse=data_Student.filter(data=>data.id==course_id)
   let total_students=student_record[0].length
   matchingCourse.forEach((data)=>{
       studentUi.details.innerHTML=`
       <span>Course:${data.course} </span>
       <span>Head Of Department: ${data.hod}</span>
       <span>Subjects: ${data.allsubjects}</span>
       <span>Total Students:${total_students}</span>
       `
   })
   student_record.forEach((obj)=>{
    obj.forEach((record)=>{
        const slist=document.createElement("div")
        slist.id="slist"
        slist.innerHTML=`
        <h3>${record.enrollment_num}</h3>
        <h3>${record.student_name}</h3>
        <h3>${record.present}%</h3>
        <h3>${record.absent}%</h3>
        <h3>${record.late}%</h3>
        `
        studentUi.studentsDiv.appendChild(slist)
    })
   })
}