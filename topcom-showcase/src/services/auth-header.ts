export default function authHeader() {
    if (typeof window === 'undefined') return { Authorization: '' };

    const userStr = sessionStorage.getItem("user");
    let user = null;
    if (userStr) {
        try {
            user = JSON.parse(userStr);
        } catch (e) {
            console.error("Error parsing user from session storage", e);
        }
    }

    if (user && user.accessToken) {
        return { Authorization: 'Bearer ' + user.accessToken };
    } else {
        return { Authorization: '' };
    }
}
