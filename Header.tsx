import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 md:px-8 py-4">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 tracking-tight">
          AI Fashion Photoshoot Studio
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Create custom photoshoots by combining clothing, models, and your own creative direction.
        </p>
      </div>
    </header>
  );
};

export default Header;
