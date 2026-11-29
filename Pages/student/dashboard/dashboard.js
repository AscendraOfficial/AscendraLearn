import { fetchSession } from "./api.js";

const loginPath = "../../Auth/login/login.html";
const byId = (id) => document.getElementById(id);

function logout() {
    for (const key of ["AUTH_TOKEN", "ACCOUNT_ID", "USERNAME"]) {
        localStorage.removeItem(key);
    }
    window.location.replace(loginPath);
}

async function verifySession() {
    const token = localStorage.getItem("AUTH_TOKEN");
    if (!token) return logout();

    try {
        const response = await fetchSession(token);
        if (response.status === 401 || response.status === 403) return logout();
        if (!response.ok) throw new Error("Session request failed");

        const data = await response.json();
        localStorage.setItem("ACCOUNT_ID", data.account_id);
        localStorage.setItem("USERNAME", data.username);

        const hour = new Date().getHours();
        byId("greeting").textContent = hour < 12 ? "Good morning," : hour < 18 ? "Good afternoon," : "Good evening,";
        byId("name").textContent = data.username;
        byId("profilePic").textContent = data.username.charAt(0).toUpperCase();
        byId("sessionStatus").hidden = true;
        document.querySelectorAll("header, #sidebar, main").forEach(element => element.hidden = false);
    } catch {
        byId("sessionStatus").textContent = "Could not verify your session. Refresh to try again.";
    }
}

byId("logoutButton").addEventListener("click", logout);
byId("joinClassroom").addEventListener("click", () => {
    const options = byId("joinOptions");
    options.hidden = !options.hidden;
    byId("joinClassroom").setAttribute("aria-expanded", String(!options.hidden));
});
byId("withCode").addEventListener("click", () => {
    byId("codePopup").hidden = false;
    byId("scanQR").hidden = true;
    byId("classroomCode").focus();
});
byId("withQR").addEventListener("click", () => {
    byId("codePopup").hidden = true;
    byId("scanQR").hidden = false;
});
byId("enterCode").addEventListener("submit", event => {
    event.preventDefault();
    alert("Classroom joining is not available yet.");
});
byId("classroomButton").addEventListener("click", () => byId("classrooms").scrollIntoView({ behavior: "smooth" }));
byId("homeButton").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
for (const id of ["leaderboardButton", "settingsButton"]) {
    byId(id).addEventListener("click", () => alert("Coming soon!"));
}

verifySession();

function goTo(url) {
	window.location.href = url
}
