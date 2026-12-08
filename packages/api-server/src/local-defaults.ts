// Local-only values. They are safe to commit because assertSafeConfig refuses
// to start the server with them outside APP_ENV=local|test.
export const LOCAL_ONLY_AUTH_SECRET = 'local-only-auth-secret-do-not-use-in-production';
export const LOCAL_SEED_PASSWORD = 'local-test-password-2026';
