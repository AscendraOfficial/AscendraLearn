import { fetchSession } from "../dashboard/api.js";

const byId = id => document.getElementById(id);

async function initialize() {
	const token = localStorage.getItem("AUTH_TOKEN");
	if (!token) return location.replace("../../Auth/login/login.html");

	try {
		const response = await fetchSession(token);
		if ([401, 403].includes(response.status)) return logout();
		if (!response.ok) throw new Error("Session unavailable");
		byId("sessionStatus").textContent = "Classroom preview — membership is not connected yet.";
		document.querySelector("header").hidden = false;
		byId("sidebar").hidden = false;
		byId("classroomMain").hidden = false;
	} catch {
		byId("sessionStatus").textContent = "Could not verify your session. Refresh to retry.";
	}
}

function logout() {
	for (const key of ["AUTH_TOKEN", "ACCOUNT_ID", "USERNAME"]) localStorage.removeItem(key);
	location.replace("../../Auth/login/login.html");
}

document.querySelectorAll("[data-panel]").forEach(button => {
	button.addEventListener("click", () => {
		document.querySelectorAll("[data-panel]").forEach(tab => {
			tab.setAttribute("aria-pressed", String(tab === button));
		});
		document.querySelectorAll(".classroom-panel").forEach(panel => {
			panel.hidden = panel.id !== button.dataset.panel;
		});
	});
});

byId("homeButton").addEventListener("click", () => location.assign("../dashboard/dashboard.html"));
byId("classroomButton").addEventListener("click", () => location.assign("../classrooms/classrooms.html"));
byId("leaderboardButton").addEventListener("click", () => document.querySelector('[data-panel="leaderboard"]').click());
byId("messagesButton").addEventListener("click", () => alert("Coming soon."));
byId("settingsButton").addEventListener("click", () => alert("Coming soon."));
byId("logoutButton").addEventListener("click", logout);

initialize();
