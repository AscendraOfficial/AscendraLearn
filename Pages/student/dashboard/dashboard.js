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
		byId("todayDate").textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(new Date());
		const goalKey = "learnStudyGoal:" + data.account_id;
		const day = new Date().toDateString();
		try {
			const saved = JSON.parse(localStorage.getItem(goalKey) || "null");
			if (saved?.day === day) byId("studyGoal").value = saved.goal;
		} catch {
			// An invalid saved goal should not prevent login.
		}
		byId("studyPlanForm").addEventListener("submit", event => {
			event.preventDefault();
			const goal = byId("studyGoal").value.trim();
			if (!goal) return;
			localStorage.setItem(goalKey, JSON.stringify({ day, goal }));
			byId("goalStatus").textContent = "Goal saved for today.";
		});
		byId("clearGoal").addEventListener("click", () => {
			localStorage.removeItem(goalKey);
			byId("studyGoal").value = "";
			byId("goalStatus").textContent = "Goal cleared.";
		});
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
byId("classroomButton").addEventListener("click", () => window.location.href = "../classrooms/classrooms.html");
byId("homeButton").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
for (const id of ["leaderboardButton", "settingsButton", "messagesButton"]) {
	byId(id).addEventListener("click", () => alert("Coming soon!"));
}

byId("openClassrooms").addEventListener("click", () => window.location.href = "../classrooms/classrooms.html");

verifySession();

