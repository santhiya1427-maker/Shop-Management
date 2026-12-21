export const AUTH_SESSION_KEY = 'frame_shop_demo_auth_session_v1';

export const DEMO_CREDENTIALS = Object.freeze({
  username: 'shopowner',
  email: 'owner@frameshop.local',
  password: '123456',
  name: 'Shop Owner',
  role: 'Administrator',
});

function isValidDemoSession(session) {
  return Boolean(
    session &&
    session.version === 1 &&
    session.username === DEMO_CREDENTIALS.username &&
    session.name === DEMO_CREDENTIALS.name &&
    session.role === DEMO_CREDENTIALS.role &&
    typeof session.sessionId === 'string' &&
    session.sessionId.length >= 16
  );
}

export function loadDemoSession() {
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    return isValidDemoSession(session) ? session : null;
  } catch {
    return null;
  }
}

function createSessionId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function authenticateDemo(username, password) {
  const normalizedUsername = username.trim().toLowerCase();
  const validUsername =
    normalizedUsername === DEMO_CREDENTIALS.username ||
    normalizedUsername === DEMO_CREDENTIALS.email;

  if (!validUsername || password !== DEMO_CREDENTIALS.password) {
    return { success: false, error: 'Username/email or password is incorrect.' };
  }

  return {
    success: true,
    session: {
      version: 1,
      sessionId: createSessionId(),
      username: DEMO_CREDENTIALS.username,
      name: DEMO_CREDENTIALS.name,
      role: DEMO_CREDENTIALS.role,
    },
  };
}

export function saveDemoSession(session) {
  window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function clearDemoSession() {
  window.localStorage.removeItem(AUTH_SESSION_KEY);
}
