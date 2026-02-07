import React from 'react';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex flex-col items-center justify-center" role="status" aria-live="polite">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white mb-4" aria-hidden="true"></div>
      <p className="text-white text-lg text-center px-4">{message}</p>
    </div>
  );
};

export default Loader;
