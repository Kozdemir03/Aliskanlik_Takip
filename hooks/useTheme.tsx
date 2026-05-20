import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ColorScheme {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  success: string;
  warning: string;
  danger: string;
  shadow: string;
  gradients: {
    background: [string, string];
    surface: [string, string];
    primary: [string, string];
    success: [string, string];
    warning: [string, string];
    danger: [string, string];
    muted: [string, string];
    empty: [string, string];
    accent: [string, string];
  };
  backgrounds: {
    input: string;
    editInput: string;
    modal: string;
  };
  statusBarStyle: "light-content" | "dark-content";
}

const lightColors: ColorScheme = {
  bg: "#f5f0ff",
  surface: "#ffffff",
  text: "#1e1030",
  textMuted: "#7c6b99",
  border: "#e0d5f5",
  primary: "#7c3aed",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  shadow: "#000000",
  gradients: {
    background: ["#f5f0ff", "#ede8ff"],
    surface: ["#ffffff", "#faf8ff"],
    primary: ["#7c3aed", "#5b21b6"],
    success: ["#10b981", "#059669"],
    warning: ["#f59e0b", "#d97706"],
    danger: ["#ef4444", "#dc2626"],
    muted: ["#a78bca", "#8b6fae"],
    empty: ["#f3f0ff", "#ede8ff"],
    accent: ["#a855f7", "#7c3aed"],
  },
  backgrounds: {
    input: "#faf8ff",
    editInput: "#f0ebff",
    modal: "#ffffff",
  },
  statusBarStyle: "dark-content" as const,
};

const darkColors: ColorScheme = {
  bg: "#0d0a1a",
  surface: "#1a1530",
  text: "#f0ebff",
  textMuted: "#9d89c4",
  border: "#2d2550",
  primary: "#a855f7",
  success: "#34d399",
  warning: "#fbbf24",
  danger: "#f87171",
  shadow: "#000000",
  gradients: {
    background: ["#0d0a1a", "#1a1530"],
    surface: ["#1a1530", "#241e45"],
    primary: ["#7c3aed", "#5b21b6"],
    success: ["#10b981", "#059669"],
    warning: ["#f59e0b", "#d97706"],
    danger: ["#ef4444", "#dc2626"],
    muted: ["#3d3460", "#2d2550"],
    empty: ["#241e45", "#1a1530"],
    accent: ["#c084fc", "#a855f7"],
  },
  backgrounds: {
    input: "#1a1530",
    editInput: "#0d0a1a",
    modal: "#1a1530",
  },
  statusBarStyle: "light-content" as const,
};

interface ThemeContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  colors: ColorScheme;
}

const ThemeContext = createContext<undefined | ThemeContextType>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("darkMode").then((value) => {
      if (value) setIsDarkMode(JSON.parse(value));
    });
  }, []);

  const toggleDarkMode = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    await AsyncStorage.setItem("darkMode", JSON.stringify(newMode));
  };

  const colors = isDarkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme, ThemeProvider içinde kullanılmalıdır.");
  }
  return context;
};

export default useTheme;
