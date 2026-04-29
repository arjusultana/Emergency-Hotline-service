function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const errEl = document.getElementById("loginError");

  showMsg("", "red");

  if (!email || !password) {
    showMsg("Please fill all fields", "red");
    return;
  }

  const btn = document.querySelector("button");
  if (btn) {
    btn.disabled = true;
    btn.innerText = "Logging in...";
  }

  fetch("login.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "email=" + encodeURIComponent(email) + "&password=" + encodeURIComponent(password)
  })
    .then(res => res.text())
    .then(data => {
      const parsed = parseResponse(data, email);

      if (parsed.status === "success") {
        const user = parsed.user || {};
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", user.email || email);
        localStorage.setItem("userName", user.name || email.split("@")[0]);
        localStorage.setItem("role", user.role || "user");

        if (!localStorage.getItem("coin")) {
          localStorage.setItem("coin", "100");
        }

        showMsg("Login successful! Redirecting...", "green");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 800);
      } else {
        showMsg(parsed.message || "Invalid email or password", "red");
        resetButton(btn);
      }
    })
    .catch(error => {
      console.warn("Server not available, demo mode:", error);
      showMsg("Server offline. Logging in as demo user...", "orange");

      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userName", email.split("@")[0]);
      localStorage.setItem("role", email.toLowerCase().includes("admin") ? "admin" : "user");
      if (!localStorage.getItem("coin")) localStorage.setItem("coin", "100");

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1200);
    });

  function showMsg(msg, color) {
    if (errEl) {
      errEl.innerText = msg;
      errEl.style.color = color;
    } else if (msg) {
      alert(msg);
    }
  }
}

function parseResponse(data, email) {
  try {
    return JSON.parse(data);
  } catch {
    const trimmed = data.trim();
    if (trimmed === "success" || trimmed.includes("success")) {
      return {
        status: "success",
        user: {
          email,
          name: email.split("@")[0],
          role: email.toLowerCase().includes("admin") ? "admin" : "user"
        }
      };
    }
    return { status: "error" };
  }
}

function resetButton(btn) {
  if (!btn) return;
  btn.disabled = false;
  btn.innerText = "Login";
}

document.addEventListener("DOMContentLoaded", function () {
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter") login();
  });
});
