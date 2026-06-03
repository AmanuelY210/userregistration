const xss = require('xss');

function sanitize(str) {
    if (typeof str !== 'string') return '';
    return xss(str.trim());
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\d\s\-\+\(\)]{7,20}$/;
    return re.test(phone);
}

function validatePassword(password) {
    if (!password || password.length < 6) return 'Password must be at least 6 characters';
    if (password.length > 128) return 'Password too long';
    return null;
}

function registerValidation(body) {
    const errors = [];
    const data = {};

    data.full_name = sanitize(body.full_name);
    if (!data.full_name) errors.push('Full name is required');

    data.username = sanitize(body.username);
    if (!data.username || data.username.length < 3) errors.push('Username must be at least 3 characters');
    if (!/^[a-zA-Z0-9_]+$/.test(data.username)) errors.push('Username can only contain letters, numbers, and underscores');

    data.email = sanitize(body.email);
    if (!data.email) errors.push('Email is required');
    else if (!validateEmail(data.email)) errors.push('Invalid email format');

    data.phone = sanitize(body.phone || '');
    if (data.phone && !validatePhone(data.phone)) errors.push('Invalid phone number format');

    const pwErr = validatePassword(body.password);
    if (pwErr) errors.push(pwErr);

    if (body.password !== body.confirm_password) errors.push('Passwords do not match');

    data.password = body.password;

    return { errors, data };
}

function profileUpdateValidation(body) {
    const errors = [];
    const data = {};

    data.full_name = sanitize(body.full_name);
    if (!data.full_name) errors.push('Full name is required');

    data.email = sanitize(body.email);
    if (!data.email) errors.push('Email is required');
    else if (!validateEmail(data.email)) errors.push('Invalid email format');

    data.phone = sanitize(body.phone || '');
    if (data.phone && !validatePhone(data.phone)) errors.push('Invalid phone number format');

    data.username = sanitize(body.username);

    return { errors, data };
}

module.exports = { sanitize, validateEmail, validatePhone, validatePassword, registerValidation, profileUpdateValidation };
