
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext();


const ADMIN_ACCOUNT = {
  id: "admin-001",
  name: "Platform Admin",
  email: "admin@roommateradar.com",
  password: "Admin@12345",
  role: "admin",
  status: "active",
};


const isValidEmail = (email) => {
  const emailRegex =
    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

  return emailRegex.test(email);
};


const isValidPassword = (password) => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;

  return passwordRegex.test(password);
};


export function AuthProvider({ children }) {

  // Load existing user from sessionStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser =
        sessionStorage.getItem("roommateUser");

      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.log("Error loading saved user:", error);
      return null;
    }
  });

 
  useEffect(() => {
    if (user) {
      sessionStorage.setItem(
        "roommateUser",
        JSON.stringify(user)
      );
    } else {
      sessionStorage.removeItem("roommateUser");
    }
  }, [user]);

  
  const getRegisteredUsers = () => {
    const savedUsers =
      localStorage.getItem("rr_users");

    return savedUsers
      ? JSON.parse(savedUsers)
      : [];
  };

  
  const login = (email, password) => {
    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail) {
      return {
        success: false,
        message: "Please enter your email address.",
      };
    }

    if (!isValidEmail(normalizedEmail)) {
      return {
        success: false,
        message: "Please enter a valid email address.",
      };
    }

    if (!password) {
      return {
        success: false,
        message: "Please enter your password.",
      };
    }

    if (!isValidPassword(password)) {
      return {
        success: false,
        message: "Password must contain at least 6 characters, one uppercase letter, one lowercase letter and one number.",
      };
    }

    // Check admin
    if (
      normalizedEmail === ADMIN_ACCOUNT.email &&
      password === ADMIN_ACCOUNT.password
    ) {
      const adminUser = {
        id: ADMIN_ACCOUNT.id,
        name: ADMIN_ACCOUNT.name,
        email: ADMIN_ACCOUNT.email,
        role: ADMIN_ACCOUNT.role,
        status: ADMIN_ACCOUNT.status,
      };

      setUser(adminUser);

      return {
        success: true,
        user: adminUser,
      };
    }

    // Check old localStorage users
    const users = getRegisteredUsers();

    const existingUser = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail &&
        u.password === password
    );

    if (!existingUser) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }

    if (existingUser.status === "blocked") {
      return {
        success: false,
        message: "Your account has been blocked by the administrator.",
      };
    }

    const loggedInUser = {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      role: existingUser.role,
      status: existingUser.status,
    };

    setUser(loggedInUser);

    return {
      success: true,
      user: loggedInUser,
    };
  };

  
  const register = (
    name,
    email,
    password,
    role = "user"
  ) => {
    const cleanName = name.trim();
    const normalizedEmail =
      email.trim().toLowerCase();

    if (!cleanName) {
      return {
        success: false,
        message: "Please enter your full name.",
      };
    }

    if (cleanName.length < 3) {
      return {
        success: false,
        message: "Name must contain at least 3 characters.",
      };
    }

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return {
        success: false,
        message: "Please enter a valid email address.",
      };
    }

    if (!password || !isValidPassword(password)) {
      return {
        success: false,
        message: "Password must contain at least 6 characters, one uppercase letter, one lowercase letter and one number.",
      };
    }

    if (normalizedEmail === ADMIN_ACCOUNT.email) {
      return {
        success: false,
        message: "This email is reserved for the platform administrator.",
      };
    }

    const users = getRegisteredUsers();

    const emailExists = users.some(
      (u) =>
        u.email.toLowerCase() === normalizedEmail
    );

    if (emailExists) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: cleanName,
      email: normalizedEmail,
      password: password,
      role: role === "lister" ? "lister" : "user",
      status: "active",
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];

    localStorage.setItem(
      "rr_users",
      JSON.stringify(updatedUsers)
    );

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
      },
    };
  };

  
  const logout = () => {
    setUser(null);

    sessionStorage.removeItem("roommateToken");
    sessionStorage.removeItem("roommateUser");
  };

  
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        register,
        logout,

        adminAccount: {
          email: ADMIN_ACCOUNT.email,
          password: ADMIN_ACCOUNT.password,
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
