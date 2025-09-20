// src/components/GptResponse.js
import React, { useState } from "react";
import Icon from './Icon';

// Custom Hook for Typewriter Effect
const useTypewriter = (text, speed = 20) => {
  const [displayText, setDisplayText] = useState('');
  const [isDone, setIsDone] = useState(false);

  React.useEffect(() => {
    if (!text) {
      setDisplayText('');
      setIsDone(true);
      return;
    }
    
    setDisplayText('');
    setIsDone(false);
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDisplayText(prevText => prevText + text.charAt(i));
        i++;
      } else {
        clearInterval(typingInterval);
        setIsDone(true);
      }
    }, speed);

    return () => clearInterval(typingInterval);
  }, [text, speed]);

  return { displayText, isDone };
};

const GptResponse = ({ text, isLoading, isDarkMode = false, currentPage = 1, totalPages = 0, onRegenerate }) => {
  const [copyText, setCopyText] = useState('Copy');
  const { displayText, isDone } = useTypewriter(text);

  const handleCopy = async () => {
    if (text) {
      await navigator.clipboard.writeText(text);
      setCopyText('Copied!');
      setTimeout(() => setCopyText('Copy'), 2000);
    }
  };

  const getInsightIcon = () => ['💡', '🎯', '✨', '🧠', '🔍', '📊'][currentPage % 6];

  return (
    <div className={`transition-all duration-300 ${isDarkMode ? 'bg-gray-800/80 border border-gray-700' : 'bg-white/80 border border-gray-200'} backdrop-blur-xl rounded-2xl shadow-lg hover:shadow-2xl`}>
      <div className={`p-5 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-gradient-to-r from-blue-500 to-purple-500 shadow-md">
               {getInsightIcon()}
             </div>
            <div>
              <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>AI Insights</h3>
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Page {currentPage} of {totalPages || '...'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onRegenerate} 
              disabled={isLoading} 
              title="Regenerate Summary" 
              className={`p-2 rounded-lg transition-all hover:scale-110 disabled:opacity-50 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
              aria-label="Regenerate summary"
            >
                <Icon name="regenerate" className={`w-5 h-5 transition-transform duration-500 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button 
              onClick={handleCopy} 
              title="Copy to clipboard" 
              className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-all ${copyText === 'Copied!' ? 'bg-green-500 text-white' : isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
              aria-label="Copy text"
            >
                <Icon name={copyText === 'Copied!' ? 'check' : 'copy'} className="w-4 h-4" />
                <span>{copyText}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 min-h-[250px] overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-400"></div>
              <p className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>AI is analyzing this page...</p>
            </div>
            <div className="space-y-3 pt-2">
              <div className={`h-4 rounded animate-pulse ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
              <div className={`h-4 rounded animate-pulse ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} w-4/5`}></div>
              <div className={`h-4 rounded animate-pulse ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} w-3/5`}></div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700/50' : 'bg-blue-50/50'} border-l-4 border-blue-500`}>
              <p className={`leading-relaxed font-sans ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                {displayText}
                {!isDone && <span className="inline-block w-0.5 h-4 bg-blue-500 animate-pulse ml-1 translate-y-0.5"></span>}
              </p>
            </div>
             <div className="relative">
                 <input 
                   type="text" 
                   placeholder="Ask a follow-up question..." 
                   disabled 
                   className={`w-full p-3 text-sm rounded-lg ${isDarkMode ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-500'} cursor-not-allowed`} 
                 />
                 <span className={`absolute right-2 top-2 text-xs px-2 py-1 rounded-full ${isDarkMode ? 'bg-purple-500 text-white' : 'bg-purple-200 text-purple-800'}`}>
                   Coming Soon
                 </span>
             </div>
          </div>
        )}
      </div>

      <div className={`h-1 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-b-2xl overflow-hidden`}>
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300" 
          style={{ width: `${totalPages > 0 ? (currentPage / totalPages) * 100 : 0}%` }} 
        />
      </div>
    </div>
  );
};

export default GptResponse;