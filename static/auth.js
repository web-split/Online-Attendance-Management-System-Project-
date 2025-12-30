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
registerBtn.addEventListener('click', flipToRegister);
registerSwitch.addEventListener('click', flipToRegister);
loginBtn.addEventListener('click', flipToLogin);
loginSwitch.addEventListener('click', flipToLogin);
document.addEventListener("DOMContentLoaded", function () {
    const registerForm = document.getElementById("registerpage"); 
    const registerBtn = document.getElementById("registerbtn");   
    registerBtn.addEventListener("click", async (event) => {
        event.preventDefault(); 
        const name = document.getElementById("registername").value.trim();
        const username = document.getElementById("registeruname").value.trim();
        const password = document.getElementById("registerpassword").value.trim();
        const enrollment = document.getElementById("registerenum").value.trim(); 
        if (!name || !username || !password || !enrollment) {
            alert("❌ Please fill all required fields!");
            return;
        }
        const formData = {
            sname: name,
            susername: username,
            spassword: password,
            senum:enrollment
        };
        try {
            const response = await fetch("/sauth/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData) 
            });
            const result = await response.json();
            if (response.ok) {
                alert("✅ Registration successful!");
                registerForm.reset(); 
                flipToLogin()
            } else {
                alert(`❌ Error: ${result.error}`);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("❌ Something went wrong. Try again later!");
        }
    });
});
document.addEventListener("DOMContentLoaded",function(){
    const loginForm=document.getElementById("logins")
    const loginBtn=document.getElementById("loginbtn")
  loginBtn.addEventListener("click", async(e)=>{
        e.preventDefault()
    const  uname=document.getElementById("username").value.trim()
    const  passwd=document.getElementById("password").value.trim()
    if(!uname || !passwd){
      alert("Some Details are missing")
      return
    }
    const loginData={
      susername:uname,
      spassword:passwd
    }  
    try {
      const response = await fetch("/sauth/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(loginData)
      });
      const result = await response.json();
      if (response.ok) {
          alert("✅ Login Successful!");
          localStorage.setItem("user", JSON.stringify(result.user)); 
          window.location.href = "/studentportal"; 
      } else {
          alert(`❌ ${result.error}`);
      }
  } catch (error) {
      console.error("Error:", error);
      alert("❌ Something went wrong. Try again!");
  }
  })  
})
