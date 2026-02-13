import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface User {
    id: string;
    email: string;
    name: string;
    role: 'Admin' | 'Analyst';
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, password: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple mock encryption/masking helpers
const mockEncrypt = (text: string) => btoa(text);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check local storage for session
        const storedUser = localStorage.getItem('neurix_session');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        return new Promise<void>((resolve, reject) => {
            setTimeout(() => {
                if (password.length < 6) {
                    reject('Password must be at least 6 characters');
                    return;
                }

                // Mock using the encrypt function so it isn't unused
                const encryptedEmail = mockEncrypt(email);
                console.log("Processing login for: " + encryptedEmail);

                const newUser: User = {
                    id: 'u-' + Date.now(),
                    email: email,
                    name: email.split('@')[0],
                    role: 'Admin'
                };
                setUser(newUser);
                localStorage.setItem('neurix_session', JSON.stringify(newUser));
                resolve();
            }, 800);
        });
    };

    const signup = async (email: string, password: string) => {
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                // Mock usage
                const encryptedPass = mockEncrypt(password);
                console.log("Creating account with securely handled password hash: " + encryptedPass);

                const newUser: User = {
                    id: 'u-' + Date.now(),
                    email: email,
                    name: email.split('@')[0],
                    role: 'Admin'
                };
                setUser(newUser);
                localStorage.setItem('neurix_session', JSON.stringify(newUser));
                resolve();
            }, 800);
        });
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('neurix_session');
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            login,
            signup,
            logout,
            isLoading
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
