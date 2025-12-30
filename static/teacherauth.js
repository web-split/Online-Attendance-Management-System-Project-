document.addEventListener("DOMContentLoaded", function () {
    const main = document.querySelector('.main');
    const loginBtn = document.getElementById('loginbtn');
    const registerBtn = document.getElementById('registerbtn');
    const registerSwitch = document.querySelector('#register');
    const loginSwitch = document.querySelector('#login');
    function flipToRegister() {
        main.classList.add('flipped');
    }
    function flipToLogin() {
        main.classList.remove('flipped');
    }
    registerSwitch.addEventListener('click', flipToRegister);
    loginSwitch.addEventListener('click', flipToLogin);
    const registerForm = document.getElementById("Tregisterpage");
    registerBtn.addEventListener("click", async (event) => {
        event.preventDefault(); 
        const name = document.getElementById("tname").value.trim();
        const username = document.getElementById("tuname").value.trim();
        const password = document.getElementById("tpassword").value.trim();
        const profession = document.getElementById("tprofession").value.trim(); 
        const subject=document.getElementById("tsubject").value;
        if (!name || !username || !password || !profession || !subject) {
            alert("❌ Please fill all required fields!");
            return;
        }
        const formData = {
            tname: name,
            tusername: username,
            tpassword: password,
            tprofession: profession,
            tsubject:subject
        };
        try {
            const response = await fetch("/tauth/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            const result = await response.json();
            if (response.ok) {
                alert("✅ Registration successful!");
                registerForm.reset(); 
                flipToLogin();
            } else {
                alert(`❌ Error: ${result.error}`);
            }
        } catch (error) {
            alert("❌ Something went wrong. Try again later! " + error);
        }
    });
    const loginForm = document.getElementById("Tlogins");
    loginBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        const uname = document.getElementById("tusername").value.trim();
        const passwd = document.getElementById("tlogpassword").value.trim(); 
        if (!uname || !passwd) {
            alert("❌ Some Details are missing");
            return;
        }
        const loginData = {
            tusername: uname,
            tpassword: passwd 
        };
        try {
            const response = await fetch("/tauth/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(loginData)
            });
            const result = await response.json();
            if (response.ok) {
                alert("✅ Login Successful!");
                localStorage.setItem("user", JSON.stringify(result.teacher));
                window.location.href = "/teacherportal";
            } else {
                alert(`❌ ${result.error}`);
            }
        } catch (error) {
            alert("❌ Something went wrong. Try again!");
        }
    });
});
