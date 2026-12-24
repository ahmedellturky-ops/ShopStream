import demoUsers from "../data/demoUsers.json";
import { readJSON, writeJSON } from "./storage";

const USERS_KEY = "shopstream-users";

// Accounts created on the Register page live only in this browser.
export function getRegisteredUsers() {
    const users = readJSON(USERS_KEY, []);
    return Array.isArray(users) ? users : [];
}

export function findUser(emailOrUsername, password) {
    const email = emailOrUsername.trim().toLowerCase();

    return [...demoUsers, ...getRegisteredUsers()].find(
        (user) =>
            user.emailOrUsername.toLowerCase() === email &&
            user.password === password
    );
}

export function emailExists(email) {
    const value = email.trim().toLowerCase();

    return [...demoUsers, ...getRegisteredUsers()].some(
        (user) => user.emailOrUsername.toLowerCase() === value
    );
}

export function registerUser({ name, email, password }) {
    const users = getRegisteredUsers();

    const user = {
        id: Date.now(),
        name: name.trim(),
        emailOrUsername: email.trim().toLowerCase(),
        password,
        role: "customer",
        createdAt: new Date().toISOString(),
    };

    writeJSON(USERS_KEY, [...users, user]);

    return user;
}

export function updateRegisteredUser(id, changes) {
    const users = getRegisteredUsers().map((user) =>
        user.id === id ? { ...user, ...changes } : user
    );

    writeJSON(USERS_KEY, users);
}

// Strip the password before the user goes into Redux / localStorage.
export function toSessionUser(user) {
    return {
        id: user.id,
        name: user.name,
        emailOrUsername: user.emailOrUsername,
        role: user.role,
        phone: user.phone || "",
        city: user.city || "",
        createdAt: user.createdAt || "2024-01-01T00:00:00.000Z",
    };
}
