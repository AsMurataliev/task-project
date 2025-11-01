describe('Authentication', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test('should login successfully with valid credentials', async () => {
        // Mock API response
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve({
                    access_token: 'test-token',
                    token_type: 'bearer'
                })
            })
        );

        const result = await Auth.handleLogin('test@example.com', 'password');
        expect(result).toBe(true);
        expect(localStorage.getItem('token')).toBe('test-token');
    });

    test('should fail login with invalid credentials', async () => {
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: false,
                json: () => Promise.resolve({
                    detail: 'Invalid credentials'
                })
            })
        );

        const result = await Auth.handleLogin('test@example.com', 'wrongpassword');
        expect(result).toBe(false);
        expect(localStorage.getItem('token')).toBeNull();
    });

    test('should check authentication status', () => {
        expect(Auth.isAuthenticated()).toBe(false);
        
        localStorage.setItem('token', 'test-token');
        expect(Auth.isAuthenticated()).toBe(true);
    });
});

// frontend/tests/test-api.js
describe('API Service', () => {
    beforeEach(() => {
        localStorage.clear();
        global.fetch.mockClear();
    });

    test('should make authorized requests with token', async () => {
        localStorage.setItem('token', 'test-token');
        
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve({ data: 'test' })
            })
        );

        await API.getProjects();
        
        expect(fetch).toHaveBeenCalledWith(
            'http://localhost:8000/api/projects/',
            expect.objectContaining({
                headers: expect.objectContaining({
                    'Authorization': 'Bearer test-token'
                })
            })
        );
    });

    test('should handle API errors', async () => {
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: false,
                status: 401,
                json: () => Promise.resolve({ detail: 'Unauthorized' })
            })
        );

        await expect(API.getProjects()).rejects.toThrow('Unauthorized');
        expect(localStorage.getItem('token')).toBeNull();
    });
});