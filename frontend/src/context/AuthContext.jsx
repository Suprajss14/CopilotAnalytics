import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [email, setEmail] = useState(localStorage.getItem('email'));
    const [employeeId, setEmployeeId] = useState(localStorage.getItem('employeeId'));
    const [isAdmin, setIsAdmin] = useState(localStorage.getItem('isAdmin') === 'true');

    const login = (newToken, newEmail, newEmployeeId, newIsAdmin) => {
        setToken(newToken);
        setEmail(newEmail);
        setEmployeeId(newEmployeeId);
        setIsAdmin(newIsAdmin);
        localStorage.setItem('token', newToken);
        localStorage.setItem('email', newEmail);
        localStorage.setItem('employeeId', newEmployeeId);
        localStorage.setItem('isAdmin', newIsAdmin);
    };

    const logout = () => {
        setToken(null);
        setEmail(null);
        setEmployeeId(null);
        setIsAdmin(false);
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('employeeId');
        localStorage.removeItem('isAdmin');
    };

    return (
        <AuthContext.Provider value={{ token, email, employeeId, isAdmin, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
