import { fetchSession } from "./api.js";

const byId = id => document.getElementById(id);
const loginPath = "../../Auth/login/login.html";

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
		try {
			const response = await fetch("https://ascendra-oc22.onrender.com/sync/learn/setup", {
				headers: { Authorization: "Bearer " + token }
			});
			if (!response.ok) throw new Error("Setup lookup failed");
			const { setup } = await response.json();
			byId("school").textContent = setup?.role === "teacher" && setup.school ? setup.school : "School not connected";
		} catch {
			byId("school").textContent = "School not connected";
		}
		const hour = new Date().getHours();
		const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
		byId("greeting").textContent = greeting + ", " + data.username;
		byId("currentDate").textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(new Date());
		byId("pfp").textContent = data.username.charAt(0).toUpperCase();
		byId("sessionStatus").hidden = true;
		document.querySelectorAll("header, #sidebar, main").forEach(element => element.hidden = false);
	} catch {
		byId("sessionStatus").textContent = "Could not verify your session. Refresh to try again.";
	}
}

const actions = [
	["createClassroom", "createClassPopup", "cancelMakeClassroom", "confirmMakeClassroom"],
	["createAssignment", "createAssignmentPopup", "cancelMakeAssignment", "confirmMakeAssignment"],
	["awardCPoints", "rewardCpoints", "cancelRewardCPoints", "confirmRewardCPoints"],
	["awardApoints", "rewardApoints", "cancelRewardAPoints", "confirmRewardAPoints"]
];

for (const [open, popup, cancel, confirm] of actions) {
	const dialog = byId(popup);
	byId(open).addEventListener("click", () => dialog.showModal());
	byId(cancel).addEventListener("click", () => dialog.close());
	byId(confirm).disabled = true;
	byId(confirm).title = "Not available until teacher permissions and backend are implemented.";
}

byId("logoutButton").addEventListener("click", logout);
byId("homeButton").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
byId("classroomButton").addEventListener("click", () => byId("classrooms").scrollIntoView({ behavior: "smooth" }));

for (const id of ["assignmentsButton", "leaderboardButton", "messagesButton", "settingsButton"]) {
	byId(id).addEventListener("click", () => alert("Coming soon!"));
}

verifySession();
