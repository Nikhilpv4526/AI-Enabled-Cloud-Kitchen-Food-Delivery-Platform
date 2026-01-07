// Test script to verify JWT token
const token = localStorage.getItem('token');
console.log('Token from localStorage:', token);
console.log('Token length:', token?.length);
console.log('Token starts with:', token?.substring(0, 20));

// Test decode (without verification)
if (token) {
    try {
        const parts = token.split('.');
        if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            console.log('Token payload:', payload);
        }
    } catch (e) {
        console.error('Error decoding token:', e);
    }
}
