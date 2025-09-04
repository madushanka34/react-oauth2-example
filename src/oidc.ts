import { UserManager, WebStorageStateStore, Log } from 'oidc-client-ts';

// Enable debug logging
Log.setLevel(Log.DEBUG);
Log.setLogger(console);

const settings = {
    authority: 'http://localhost:9053/auth2service', // Your auth server's issuer URI
    client_id: 'react-app-client-id',
    redirect_uri: 'http://localhost:3000/callback', // The URL where the auth server will redirect back
    post_logout_redirect_uri: 'http://localhost:3000',
    response_type: 'code',
    scope: 'openid profile',
    // Use WebStorageStateStore to prevent tokens from being in-memory only
    userStore: new WebStorageStateStore({ store: window.localStorage }),
};

export const userManager = new UserManager(settings);