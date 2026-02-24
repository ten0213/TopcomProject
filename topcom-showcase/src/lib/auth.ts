const API_URL = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/auth` : 'http://localhost:8088/api/auth';

export const authService = {
    async login(username: string, password: string) {
        const response = await fetch(`${API_URL}/signin`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
        }

        const data = await response.json();
        if (data.accessToken) {
            this.setSession(data);
        }
        return data;
    },

    handleSocialLogin(token: string) {
        // Construct minimal user object from token (username extracted in backend, but here we just need token)
        // Ideally backend should return full user object in redirect, but standard oauth redirect just passes token.
        // We can fetch user details using the token.
        // For now, let's just save the token. getAuthHeader will use it.
        // But getCurrentUser expects {accessToken: ...}.
        const data = { accessToken: token, tokenType: "Bearer" };
        this.setSession(data);
    },

    setSession(data: any) {
        if (typeof window !== 'undefined') {
            sessionStorage.setItem('user', JSON.stringify(data));
            window.dispatchEvent(new Event('auth-change'));
        }
    },

    async signup(username: string, email: string, password: string) {
        const response = await fetch(`${API_URL}/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Signup failed');
        }

        return await response.json();
    },

    async verifyEmail(email: string, code: string) {
        const response = await fetch(`${API_URL}/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, code }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Verification failed');
        }

        return await response.json();
    },

    async withdrawUser() {
        const user = this.getCurrentUser();
        if (!user || !user.accessToken) {
            throw new Error('User not authenticated');
        }

        const response = await fetch(`${API_URL}/withdraw`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${user.accessToken}`
            }
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || 'Failed to withdraw account');
        }

        return response.json();
    },

    logout() {
        if (typeof window !== 'undefined') {
            sessionStorage.removeItem('user');
            window.dispatchEvent(new Event('auth-change'));
        }
    },

    getCurrentUser() {
        if (typeof window === 'undefined') return null;

        const userStr = sessionStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    },

    getAuthHeader() {
        const user = this.getCurrentUser();
        if (user && user.accessToken) {
            return { Authorization: 'Bearer ' + user.accessToken };
        }
        return {};
    },
};
