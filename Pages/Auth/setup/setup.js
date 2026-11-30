import { fetchSession } from "../../student/dashboard/api.js";

const form = document.getElementById("setupForm");
const status = document.getElementById("status");

async function initialize() {
	const token = localStorage.getItem("AUTH_TOKEN");
	if (!token) return location.replace("../login/login.html");

	try {
		const response = await fetchSession(token);
		if (response.status === 401 || response.status === 403) return location.replace("../login/login.html");
		if (!response.ok) throw new Error("Session failed");
		const data = await response.json();
		const key = "learnSetup:" + data.account_id;
		form.hidden = false;
		status.textContent = "";
		form.addEventListener("submit", event => {
			event.preventDefault();
			const role = new FormData(form).get("role");
			if (!["student", "teacher"].includes(role)) return;
			try {
				localStorage.setItem(key, JSON.stringify({ role, school: document.getElementById("school").value.trim() }));
				location.replace("../../" + role + "/dashboard/dashboard.html");
			} catch {
				status.textContent = "Could not save your setup.";
			}
		});
	} catch {
		status.textContent = "Could not verify your session. Refresh to try again.";
	}
}

initialize();
