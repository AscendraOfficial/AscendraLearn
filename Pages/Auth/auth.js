const loginForm = document.getElementById("login");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const response = await fetch("https://ascendra-oc22.onrender.com/sync/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });

    if (response.ok) {
		const data = await response.json();

		sessionStorage.setItem("ACCOUNT_ID", data.account_id);
		sessionStorage.setItem("USERNAME", data.username);
    	alert("Login successful!");
	} else {
   		alert("Login failed!");
}
});	