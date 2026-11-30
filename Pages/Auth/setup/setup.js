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
		const url = "https://ascendra-oc22.onrender.com/sync/learn/setup";
		const headers = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
		let setup;
		try {
			const setupResponse = await fetch(url, { headers });
			if (!setupResponse.ok) throw new Error("Setup lookup failed");
			({ setup } = await setupResponse.json());
		} catch {
			status.textContent = "Global setup is temporarily unavailable. You can still use the student dashboard.";
			const link = document.createElement("a");
			link.href = "../../student/dashboard/dashboard.html";
			link.textContent = "Continue to student dashboard";
			status.after(link);
			return;
		}
		if (["student", "teacher"].includes(setup?.role)) {
			return location.replace("../../" + setup.role + "/dashboard/dashboard.html");
		}
		form.hidden = false;
		status.textContent = "";
		form.addEventListener("submit", async event => {
			event.preventDefault();
			const role = new FormData(form).get("role");
			if (!["student", "teacher"].includes(role)) return;
			try {
				const response = await fetch(url, {
					method: "PUT",
					headers,
					body: JSON.stringify({ role, school: document.getElementById("school").value.trim() })
				});
				if (!response.ok) throw new Error("Setup save failed");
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
