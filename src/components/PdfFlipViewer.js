// src/components/PdfFlipViewer.js
import React, { useState, useCallback, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Virtuoso } from 'react-virtuoso';
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

import { getPageSummary } from "../api";
import GptResponse from "./GptResponse";
import PageFlipComponent from "./PageFlipComponent";
import Icon from "./Icon";

pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.js`;

const ControlButton = ({ onClick, children, title, disabled = false, isDarkMode }) => (
  <button
    onClick={onClick}
    title={title}
    disabled={disabled}
    className={`p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
      isDarkMode
        ? 'bg-gray-700 hover:bg-gray-600 disabled:hover:bg-gray-700'
        : 'bg-gray-200 hover:bg-gray-300 disabled:hover:bg-gray-200'
    }`}
    aria-label={title}
  >
    {children}
  </button>
);

const PdfFlipViewer = ({ isDarkMode = false }) => {
  const [pdfFile, setPdfFile] = useState("/sample.pdf");
  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [description, setDescription] = useState("");
  const [isDescriptionLoading, setIsDescriptionLoading] = useState(false);
  const [pdfDocument, setPdfDocument] = useState(null);
  const [viewMode, setViewMode] = useState('flip');
  const [zoom, setZoom] = useState(1);
  const virtuosoRef = useRef(null);

  const onFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setPdfFile(file);
      setCurrentPage(1);
      setNumPages(null);
      setPdfDocument(null);
    }
  };

  const onDocumentLoadSuccess = (pdf) => {
    setNumPages(pdf.numPages);
    setPdfDocument(pdf);
    fetchDescription(1);
  };

  const fetchDescription = useCallback(async (pageToFetch) => {
    if (!pdfDocument || isDescriptionLoading) return;

    setIsDescriptionLoading(true);
    setDescription("");
    try {
      const page = await pdfDocument.getPage(pageToFetch);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(" ");
      const summary = await getPageSummary(pageText);
      setDescription(summary);
    } catch (error) {
      console.error("Failed to extract text or get summary:", error);
      setDescription("❌ Could not generate summary for this page.");
    } finally {
      setIsDescriptionLoading(false);
    }
  }, [pdfDocument, isDescriptionLoading]);

  const handlePageChange = useCallback((newPageNumber) => {
    if (newPageNumber > 0 && newPageNumber <= numPages) {
      setCurrentPage(newPageNumber);
      fetchDescription(newPageNumber);
      if (viewMode === 'scroll' && virtuosoRef.current) {
        virtuosoRef.current.scrollToIndex({ index: newPageNumber - 1, align: 'start' });
      }
    }
  }, [numPages, viewMode, fetchDescription]);

  const handlePageInputChange = (e) => {
    const targetPage = parseInt(e.target.value, 10);
    if (!isNaN(targetPage) && targetPage > 0 && targetPage <= numPages) {
      handlePageChange(targetPage);
    }
  };
  
  const handleVisiblePagesChanged = (pages) => {
    if (pages.length > 0 && viewMode === 'scroll') {
      const newPage = pages[0].index + 1;
      if (newPage !== currentPage) {
        setCurrentPage(newPage);
        fetchDescription(newPage);
      }
    }
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoom = () => setZoom(1);
  
  const ViewerPlaceholder = ({ message, error = false }) => (
    <div className={`w-full h-full flex items-center justify-center rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200/50'}`}>
        <div className="text-center">
          {!error && <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>}
          {error && <p className="text-3xl mb-2">😕</p>}
          <p className={`mt-4 text-lg ${isDarkMode ? (error ? 'text-red-300' : 'text-gray-300') : (error ? 'text-red-600' : 'text-gray-600')}`}>{message}</p>
        </div>
    </div>
  );

  return (
    <div className={`max-w-8xl mx-auto rounded-xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border'}`}>
      {/* Top Control Bar */}
      <div className={`p-3 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all ${isDarkMode ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}>
            <Icon name="upload" className="w-4 h-4" />
            <span>Upload PDF</span>
            <input type="file" onChange={onFileChange} className="hidden" accept="application/pdf" />
          </label>
          
          {numPages && (
            <div className="flex items-center gap-2">
              <ControlButton onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage <= 1} isDarkMode={isDarkMode} title="Previous Page">
                <Icon name="prev" />
              </ControlButton>
              <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Page
                <input 
                  type="number" 
                  value={currentPage} 
                  onChange={handlePageInputChange}
                  className={`w-12 text-center mx-1.5 p-1 rounded ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300'} border`} 
                />
                of {numPages}
              </span>
              <ControlButton onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= numPages} isDarkMode={isDarkMode} title="Next Page">
                <Icon name="next" />
              </ControlButton>
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className={`flex rounded-lg p-1 ${isDarkMode ? 'bg-gray-900/50' : 'bg-gray-100'}`}>
                <button onClick={() => setViewMode('flip')} className={`px-3 py-1 rounded-md text-sm font-medium ${viewMode === 'flip' ? 'bg-blue-500 text-white shadow' : ''}`}>📖 Flip</button>
                <button onClick={() => setViewMode('scroll')} className={`px-3 py-1 rounded-md text-sm font-medium ${viewMode === 'scroll' ? 'bg-blue-500 text-white shadow' : ''}`}>📜 Scroll</button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ControlButton onClick={handleZoomOut} isDarkMode={isDarkMode} title="Zoom Out"><Icon name="zoomOut" /></ControlButton>
            <span className={`px-3 py-1.5 rounded-lg w-20 text-center text-sm font-semibold ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>{Math.round(zoom * 100)}%</span>
            <ControlButton onClick={handleZoomIn} isDarkMode={isDarkMode} title="Zoom In"><Icon name="zoomIn" /></ControlButton>
            <ControlButton onClick={resetZoom} isDarkMode={isDarkMode} title="Reset Zoom"><Icon name="reset" /></ControlButton>
          </div>
        </div>
      </div>

      {/* Main Content Area with 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3">
        {/* Left Column: PDF Viewer */}
        <div className={`lg:col-span-2 h-[calc(100vh-170px)] overflow-auto p-4 lg:p-8 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
          <Document 
            file={pdfFile} 
            onLoadSuccess={onDocumentLoadSuccess} 
            loading={<ViewerPlaceholder message="Loading Document..." />} 
            error={<ViewerPlaceholder message="Failed to load PDF" error />}
          >
            {numPages && (
              viewMode === 'flip' ? (
                <PageFlipComponent onFlip={handlePageChange} currentPage={currentPage}>
                  {Array.from(new Array(numPages), (el, index) => (
                    <div key={`page_${index + 1}`} className="bg-white">
                      <Page pageNumber={index + 1} scale={zoom} renderAnnotationLayer={false} renderTextLayer={false}/>
                    </div>
                  ))}
                </PageFlipComponent>
              ) : (
                <Virtuoso
                  ref={virtuosoRef}
                  style={{ height: '100%' }}
                  data={Array.from({ length: numPages })}
                  itemContent={(index) => (
                    <div className="flex justify-center mb-8">
                      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                        <Page pageNumber={index + 1} scale={zoom} />
                      </div>
                    </div>
                  )}
                  rangeChanged={handleVisiblePagesChanged}
                />
              )
            )}
          </Document>
        </div>
        
        {/* Right Column: AI Insights Sidebar */}
        <div className={`lg:col-span-1 h-[calc(100vh-170px)] overflow-y-auto p-4 border-l ${isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
          <GptResponse 
            text={description} 
            isLoading={isDescriptionLoading} 
            isDarkMode={isDarkMode} 
            currentPage={currentPage} 
            totalPages={numPages} 
            onRegenerate={() => fetchDescription(currentPage)} 
          />
        </div>
      </div>
    </div>
  );
};

export default PdfFlipViewer;