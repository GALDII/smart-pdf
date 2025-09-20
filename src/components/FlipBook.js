import React, { useState } from "react";

const FlipBook = ({ children, onFlip, currentPage }) => {
  const [page, setPage] = useState(0);

  const goToNext = () => {
    if (page < children.length - 1) {
      const newPage = page + 1;
      setPage(newPage);
      onFlip({ data: newPage });
    }
  };

  const goToPrev = () => {
    if (page > 0) {
      const newPage = page - 1;
      setPage(newPage);
      onFlip({ data: newPage });
    }
  };

  const goToPage = (pageNumber) => {
    if (pageNumber >= 0 && pageNumber < children.length) {
      setPage(pageNumber);
      onFlip({ data: pageNumber });
    }
  };

  return (
    <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
      <div className="w-full h-full">
        {children[page]}
      </div>
      
      {/* Navigation controls */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-4 bg-white/90 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg">
        <button
          onClick={goToPrev}
          disabled={page === 0}
          className="px-3 py-1 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors text-sm font-medium"
        >
          ← Prev
        </button>
        
        <div className="flex items-center space-x-2">
          <input
            type="number"
            min="1"
            max={children.length}
            value={page + 1}
            onChange={(e) => goToPage(parseInt(e.target.value) - 1)}
            className="w-12 text-center text-sm border border-gray-300 rounded px-2 py-1"
          />
          <span className="text-sm text-gray-600">of {children.length}</span>
        </div>
        
        <button
          onClick={goToNext}
          disabled={page === children.length - 1}
          className="px-3 py-1 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors text-sm font-medium"
        >
          Next →
        </button>
      </div>

      {/* Page indicator dots */}
      <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
        {page + 1} / {children.length}
      </div>
    </div>
  );
};

export default FlipBook;