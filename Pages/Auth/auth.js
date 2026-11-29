const API_URL = "https://ascendra-oc22.onrender.com";
const loginForm = document.getElementById("login");
const signupForm = document.getElementById("signupForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {
            const response = await fetch(API_URL + "/sync/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const data = await response.json();
                sessionStorage.setItem("ACCOUNT_ID", data.account_id);
                sessionStorage.setItem("USERNAME", data.username);
				sessionStorage.setItem("AUTH_TOKEN", data.token);
                window.location.href = "../../student/dashboard/dashboard.html";
            } else {
                alert("Login failed!");
            }
        } catch {
            alert("Could not connect to Ascendra. Please try again.");
        }
    });
}

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const surname = document.getElementById("surname").value.trim();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (!name || !surname || !/^[A-Za-z0-9._-]{1,20}$/.test(username)) {
            alert("Enter a name and a username of 1–20 letters, numbers, dots, underscores or hyphens.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        const hasNumber = /[0-9]/.test(password);
        const hasUppercase = /[A-Z]/.test(password);
        const hasSpecial = /[^a-zA-Z0-9\s]/.test(password);

        if (password.length > 128 || !(password.length >= 15 ||
            (password.length >= 8 && hasNumber && hasUppercase && hasSpecial))) {
            alert("Use 15+ characters, or 8+ with an uppercase letter, a number and a special character (maximum 128).");
            return;
        }

        const submit = signupForm.querySelector('[type="submit"]');
        submit.disabled = true;

        try {
            const response = await fetch(API_URL + "/sync/account", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    account_id: crypto.randomUUID(),
                    username,
                    password,
                    profile: { name, surname }
                })
            });

            const data = await response.json();
            if (!response.ok) {
                alert(data.message || "Signup failed!");
                return;
            }

            alert("Account created! You can now log in.");
            window.location.href = "../login/login.html";
        } catch {
            alert("Could not complete signup. If your account was created, try logging in before retrying.");
        } finally {
            submit.disabled = false;
        }
    });
}
