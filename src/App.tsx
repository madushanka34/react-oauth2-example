import React, { useEffect, useState } from 'react';

/**
 * The main component for the home page.
 * It now handles all UI, authentication state, and protected resource fetching within a single file.
 */
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [protectedData, setProtectedData] = useState(null);
  const [apiError, setApiError] = useState(null);
  const protectedEndpoint = 'http://localhost:8081/api/protected';

  // --- Functions for state management and API calls ---

  /**
   * Simulates a login by storing a mock access token and user profile in localStorage.
   * In a real application, this would be handled by oidc-client-ts after a successful sign-in.
   */
  const login = () => {
    // A mock access token and user profile
    const mockAccessToken = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjkwNTMvYXV0aDJzZXJ2aWNlIiwiZXhwIjoyNTQwMTQyODg2LCJpYXQiOjE2ODAxNDI4ODYsInN1YiI6Im1vY2stc3ViamVjdCIsIm5hbWUiOiJNb2NrIFVzZXIifQ.J5n-Y5cT2-wD_r_T6l_Z9-d1g_3S3u_4P_5k_6J_7y_8z_9A_0B_1C_2D_3E_4F_5G_6H_7I_8J_9K_0L_1M_2N_3O_4P_5Q_6R_7S_8T_9U_0V_1W_2X_3Y_4Z';
    const mockUserProfile = { name: 'Mock User' };
    
    localStorage.setItem('access_token', mockAccessToken);
    localStorage.setItem('user_profile', JSON.stringify(mockUserProfile));
    setIsAuthenticated(true);
    setUserProfile(mockUserProfile);
  };

  /**
   * Initiates the logout process by clearing the token from localStorage.
   */
  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_profile');
    setIsAuthenticated(false);
    setUserProfile(null);
    setProtectedData(null);
    setApiError(null);
  };

  /**
   * Fetches the protected resource using the access token from localStorage.
   */
  const fetchProtectedResource = async () => {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
      setApiError("Authentication failed or token is missing. Please log in first.");
      return;
    }

    try {
      const response = await fetch(protectedEndpoint, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
      });

      if (!response.ok) {
        setApiError(`HTTP Error: ${response.status} - ${response.statusText}`);
        setProtectedData(null);
        return;
      }

      const data = await response.text();
      setProtectedData(data);
      setApiError(null);
    } catch (err) {
      console.error('Fetch error:', err);
      setApiError("Could not connect to the resource server. Please ensure it is running at http://localhost:8081 and CORS is configured.");
      setProtectedData(null);
    }
  };

  useEffect(() => {
    // Check for an existing token on component load
    const accessToken = localStorage.getItem('access_token');
    const userProfileString = localStorage.getItem('user_profile');

    if (accessToken && userProfileString) {
      try {
        const profile = JSON.parse(userProfileString);
        setIsAuthenticated(true);
        setUserProfile(profile);
      } catch (e) {
        console.error("Failed to parse user profile from localStorage", e);
        logout(); // Clear invalid data
      }
    } else {
      setIsAuthenticated(false);
      setUserProfile(null);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6">Resource Client App</h1>

        {isAuthenticated ? (
          <div>
            <p className="text-xl text-gray-700 mb-2">You are logged in.</p>
            <p className="text-2xl font-semibold text-blue-600 mb-4">Welcome, {userProfile?.name || 'User'}!</p>
            
            <div className="space-y-4 mb-8">
              <button
                onClick={fetchProtectedResource}
                className="w-full py-3 px-6 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                Fetch Protected Data
              </button>
              <button
                onClick={logout}
                className="w-full py-3 px-6 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                Logout
              </button>
            </div>
            
            {protectedData && (
              <div className="bg-green-50 p-6 mt-4 rounded-lg border border-green-300">
                <h3 className="text-xl font-bold text-green-800 mb-2">Protected API Response:</h3>
                <p className="text-gray-800 text-base font-mono whitespace-pre-wrap">{protectedData}</p>
              </div>
            )}
            
            {apiError && (
              <div className="bg-red-50 p-4 mt-4 rounded-lg border border-red-300">
                <p className="text-red-800 text-sm font-medium">{apiError}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xl text-gray-700">You are not logged in.</p>
            <button
              onClick={login}
              className="w-full py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Simulate Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
