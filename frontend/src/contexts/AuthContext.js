import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import api from '../lib/api';
import { initializeSocket, disconnectSocket } from '../lib/socket';

// 1️⃣ Create & export context (so legacy imports still work)
export const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: true,
  error: null,
};

// 2️⃣ Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case 'AUTH_FAIL':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    default:
      return state;
  }
};

// 3️⃣ AuthProvider
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Keep axios auth header & localStorage in sync with token
  useEffect(() => {
    if (state.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
      localStorage.setItem('token', state.token);
      // Initialize socket when token is available
      initializeSocket();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      // Disconnect socket when token is removed
      disconnectSocket();
    }
  }, [state.token]);

  // Load user on first mount (useful on page refresh with existing token)
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Set axios header before making request
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // Use the centralized api instance which has proper baseURL and interceptors
          const res = await api.get('/auth/me');
          dispatch({
            type: 'AUTH_SUCCESS',
            payload: { user: res.data.user, token: token },
          });
        } catch (error) {
          // Token is invalid, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          delete axios.defaults.headers.common['Authorization'];
          dispatch({ type: 'AUTH_FAIL', payload: null });
        }
      } else {
        dispatch({ type: 'AUTH_FAIL', payload: null });
      }
    };
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Login user
  const login = async (email, password) => {
    try {
      dispatch({ type: 'AUTH_START' });
      // Use the centralized api instance
      const res = await api.post('/auth/login', { email, password });
      // Expecting { user, token } from API
      const { user, token } = res.data;
      
      // Store token and user in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Set axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
      return { success: true, user, token };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      dispatch({ type: 'AUTH_FAIL', payload: message });
      return { success: false, message };
    }
  };

  // Register user
  const register = async (name, email, password) => {
    try {
      dispatch({ type: 'AUTH_START' });
      // Use the centralized api instance
      const res = await api.post('/auth/register', { name, email, password });
      // Expecting { user, token } from API
      const { user, token } = res.data;
      
      // Store token and user in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Set axios header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
      return { success: true, user, token };
    } catch (error) {
      const message = error.response?.data?.message || 
                     (error.response?.data?.errors && error.response.data.errors[0]?.msg) ||
                     'Registration failed';
      dispatch({ type: 'AUTH_FAIL', payload: message });
      return { success: false, message };
    }
  };

  // Logout user
  const logout = () => {
    // Disconnect socket
    disconnectSocket();
    // Clear all auth-related data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    dispatch({ type: 'LOGOUT' });
  };

  // Clear error
  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });

  // Update user object in memory
  const updateUser = (userData) => dispatch({ type: 'UPDATE_USER', payload: userData });

  // 4️⃣ Context value
  const value = {
    user: state.user,
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,
    login,
    register,
    logout,
    clearError,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 5️⃣ Custom hook to use context (preferred)
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};