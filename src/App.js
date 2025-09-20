// src/App.js
import React, { useState } from "react";
import PdfFlipViewer from "./components/PdfFlipViewer";
import "./styles/custom.css";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDarkMode
        ? 'bg-gray-900 text-white'
        : 'bg-gray-100 text-gray-800'
    }`}>
      {/* Header */}
      <header className="relative z-10 py-6 px-4 md:px-8">
        <div className="max-w-8xl mx-auto flex justify-between items-center">
          <div className="flex-1">
            <h1 className="text-3xl font-bold">
              <span className="mr-3">📘</span>
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Smart PDF Viewer
              </span>
            </h1>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Interactive reader with AI-powered insights
            </p>
          </div>
          
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-3 rounded-full transition-all duration-300 hover:scale-110 ${
              isDarkMode
                ? 'bg-yellow-400 text-gray-900 hover:bg-yellow-300'
                : 'bg-gray-800 text-yellow-400 hover:bg-gray-700'
            }`}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-8 pb-8">
        <PdfFlipViewer isDarkMode={isDarkMode} />
      </main>
    </div>
  );
}

export default App;