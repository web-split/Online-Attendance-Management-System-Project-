const start=document.querySelector(".get-start")
const film=document.querySelector(".film")
const closebtn=document.querySelector(".close")
const footer=document.querySelector("footer")
const main=document.querySelector(".main")
start.addEventListener("click",()=>{
        film.style.zIndex="2"
        film.style.display="flex"    
        film.style.animation="reveal 900ms ease-in-out"
        footer.style.top="60vh"
        document.querySelectorAll(".capsule").forEach(el => el.remove());
})
closebtn.addEventListener("click", function(){
        film.style.display="none"
        footer.style.top=''
        main.innerHTML=`
        <!-- heading -->
        <div class="heading">
            Attendance Management System
        </div>
        <div class="capsule">
            <div class="section">
                <h1>For Student's</h1>
                <ul>
                    <li>View subject-wise attendance with percentage</li>
                        <li>Know your course and subject teachers</li>
                        <li>See HOD and course details</li>
                        <li>Real-time attendance updates</li>
                        <li>Mobile and web friendly interface</li>
                </ul>
            </div>
            <div class="right-capsule">
            </div>
        </div><!--capsule end-->
        <div class="capsule">
            <div class="teacher">
            </div>
            <div class="section">
                <h1>For Teacher's</h1>
                <ul>
                    <li>Create and manage courses & subjects</li>
                        <li>Mark attendance in bulk or individually</li>
                        <li>Track student progress by subject</li>
                        <li>Get an overview of classes and semesters</li>
                        <li>Access attendance history anytime</li>
                    </ul>
            </div>
        </div>
        <!--capsule end-->
        `
})
