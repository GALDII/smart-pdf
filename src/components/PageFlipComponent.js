// src/components/PageFlipComponent.js

import React, { useRef, useEffect, useCallback } from 'react';
import HTMLFlipBook from 'react-pageflip';

const PageFlipComponent = ({ children, onFlip, currentPage }) => {
  const flipBookRef = useRef(null);

  const handleFlip = useCallback((newPageNumber) => {
    if (flipBookRef.current && flipBookRef.current.pageFlip()) {
        flipBookRef.current.pageFlip().flip(newPageNumber - 1);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (flipBookRef.current && flipBookRef.current.pageFlip()) {
        if (event.key === 'ArrowLeft') {
          flipBookRef.current.pageFlip().flipPrev();
        } else if (event.key === 'ArrowRight') {
          flipBookRef.current.pageFlip().flipNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  useEffect(() => {
    if (flipBookRef.current && flipBookRef.current.pageFlip()) {
      const internalPage = flipBookRef.current.pageFlip().getCurrentPageIndex();
      if (internalPage !== currentPage - 1) {
        handleFlip(currentPage);
      }
    }
  }, [currentPage, handleFlip]);

  const onPage = (e) => {
    onFlip(e.data + 1);
  };

  return (
    // CORRECTED: Added mx-auto to center the fixed-width flipbook
    <div className="mx-auto">
      <HTMLFlipBook
        width={550}
        height={733}
        // REMOVED: size="stretch" which was causing the conflict
        minWidth={315}
        maxWidth={1000}
        minHeight={400}
        maxHeight={1533}
        maxShadowOpacity={0.5}
        showCover={false}
        mobileScrollSupport={true}
        onFlip={onPage}
        ref={flipBookRef}
        className="rounded-lg shadow-xl"
      >
        {children}
      </HTMLFlipBook>
    </div>
  );
};

export default PageFlipComponent;