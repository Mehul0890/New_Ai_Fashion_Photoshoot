import React from 'react';
import { GeneratedImage } from '../types';

declare const JSZip: any; // From CDN in index.html

interface ImageGalleryProps {
  images: GeneratedImage[];
  error: string | null;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ images, error }) => {

  const downloadImage = (src: string, filename: string) => {
    const link = document.createElement('a');
    link.href = src;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllAsZip = async () => {
    if (!images.length) return;
    const zip = new JSZip();
    
    // Use Promise.all to fetch all images concurrently for faster zipping
    await Promise.all(images.map(async (image, index) => {
      const response = await fetch(image.src);
      const blob = await response.blob();
      zip.file(`variation_${index + 1}.png`, blob);
    }));

    zip.generateAsync({ type: 'blob' }).then(function (content: Blob) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = 'fashion-photoshoot.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    });
  };
  
  const getTitle = (index: number) => {
    return `Variation ${index + 1}`;
  }

  if (error) {
    return (
      <div role="alert" className="flex items-center justify-center h-full bg-red-50 border border-red-200 rounded-lg p-8">
        <p className="text-red-600 text-center">{error}</p>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white rounded-lg shadow-lg p-8 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <h3 className="text-xl font-semibold text-gray-700">Your Photoshoot Awaits</h3>
        <p className="text-gray-500 mt-2">Upload your assets, customize the settings, and click "Generate".</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold">Generated Photoshoot</h2>
        <button
          onClick={downloadAllAsZip}
          className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          Download All (.zip)
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {images.map((image, index) => (
          <div key={image.id} className="group relative border rounded-lg overflow-hidden shadow-sm">
            <img src={image.src} alt={`Variation: ${getTitle(index)}`} className="w-full h-auto object-cover aspect-[3/4]" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex flex-col justify-end p-4">
               <h4 className="text-white font-bold text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">{getTitle(index)}</h4>
               <button
                onClick={() => downloadImage(image.src, `variation_${index + 1}.png`)}
                className="mt-2 bg-white text-gray-800 font-semibold py-1 px-3 rounded-full text-sm self-start opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 translate-y-4 group-hover:translate-y-0"
               >
                Download
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGallery;
