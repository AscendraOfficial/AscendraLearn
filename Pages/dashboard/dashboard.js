async function verifySession() {
    const token = sessionStorage.getItem("AUTH_TOKEN");

    if (!token) {
        window.location.href = "../Auth/login/login.html";
        return;
    }

    try {
        const response = await fetch(
            "https://ascendra-oc22.onrender.com/sync/session",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 401 || response.status === 403) {
            sessionStorage.removeItem("AUTH_TOKEN");
            sessionStorage.removeItem("ACCOUNT_ID");
            sessionStorage.removeItem("USERNAME");

            window.location.href = "../Auth/login/login.html";
            return;
        }

        if (!response.ok) {
            alert("Server error. Please try again.");
            return;
        }

        const data = await response.json();

        sessionStorage.setItem("ACCOUNT_ID", data.account_id);
        sessionStorage.setItem("USERNAME", data.username);

        console.log("Session verified!");
    } catch (error) {
        alert("Could not connect to Ascendra. Please try again.");
    }
}

verifySession();
document.getElementById("logoutButton").addEventListener("click", function () {
    sessionStorage.removeItem("AUTH_TOKEN");
    sessionStorage.removeItem("ACCOUNT_ID");
    sessionStorage.removeItem("USERNAME");

    window.location.replace("../Auth/login/login.html");
});