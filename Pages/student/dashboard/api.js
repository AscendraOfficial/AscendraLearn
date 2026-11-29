const API_URL = "https://ascendra-oc22.onrender.com";

export async function fetchSession(token) {
    return fetch(API_URL + "/sync/session", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
}
