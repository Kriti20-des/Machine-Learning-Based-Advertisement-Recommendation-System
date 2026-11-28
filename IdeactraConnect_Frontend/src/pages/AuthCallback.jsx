import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
  const { setUserFromToken, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Signing you in...');

  // Reactive redirect when authentication state changes to true
  useEffect(() => {
    if (isAuthenticated) {
      console.log('AuthCallback: Session verification SUCCESS. User is authenticated!');
      console.log('AuthCallback: Redirecting to /...');
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let isMounted = true;
    let timeoutId;

    console.log("CURRENT URL:", window.location.href);

    const token = new URLSearchParams(window.location.search).get("token");

    console.log("TOKEN FROM URL:", token);
    
    const error = new URLSearchParams(window.location.search).get('error');

    console.log('AuthCallback: Query parameters read:', { hasToken: !!token, error });

    if (error) {
      console.error('AuthCallback: Login error reported by backend:', error);
      setStatus('Login failed: ' + error + '. Redirecting...');
      timeoutId = setTimeout(() => {
        if (isMounted) navigate('/login');
      }, 2000);
      return () => {
        isMounted = false;
        clearTimeout(timeoutId);
      };
    }

    if (!token) {
      console.warn('AuthCallback: No token found in URL query parameters.');
      setStatus('Missing token. Redirecting to login...');
      timeoutId = setTimeout(() => {
        if (isMounted) navigate('/login');
      }, 2000);
      return () => {
        isMounted = false;
        clearTimeout(timeoutId);
      };
    }

    // Store token in localStorage
    console.log('AuthCallback: Token received successfully from URL. Saving to localStorage...');
    localStorage.setItem('token', token);
    console.log("TOKEN SAVED:", token);
    console.log("LOCAL STORAGE:", localStorage.getItem("token"));
    console.log('AuthCallback: Token saved. Current token in localStorage:', localStorage.getItem('token'));
    
    setStatus('Verifying session...');
    
    // Update AuthContext
    setUserFromToken(token)
      .then((user) => {
        if (!isMounted) return;
        if (!user) {
          console.warn('AuthCallback: Session verification FAILED. user is null.');
          setStatus('Failed to verify session. Redirecting...');
          timeoutId = setTimeout(() => {
            if (isMounted) navigate('/login');
          }, 2000);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error('AuthCallback: Exception during session verification:', err);
        setStatus('Failed to load user profile. Redirecting...');
        timeoutId = setTimeout(() => {
          if (isMounted) navigate('/login');
        }, 2000);
      });

    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [navigate, setUserFromToken]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
      <div className="flex flex-col items-center gap-5 p-10 bg-white rounded-[28px] shadow-sm border border-slate-200 max-w-sm w-full text-center">
        {/* Spinner */}
        <div className="h-12 w-12 rounded-full border-4 border-[#0B1736] border-t-transparent animate-spin" />
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-1">Completing Login</h2>
          <p className="text-sm text-slate-500">{status}</p>
        </div>
      </div>
    </div>
  );
}
