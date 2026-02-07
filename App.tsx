import React from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ImageGallery from './components/ImageGallery';
import Loader from './components/Loader';
import { useImageGeneration } from './hooks/useImageGeneration';

const App: React.FC = () => {
  const imageGenerationProps = useImageGeneration();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        {imageGenerationProps.isLoading && <Loader message={imageGenerationProps.loadingMessage} />}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 xl:col-span-3">
            <ImageUploader
              {...imageGenerationProps}
              hasGeneratedImages={imageGenerationProps.generatedImages.length > 0}
            />
          </div>
          <div className="lg:col-span-8 xl:col-span-9">
            <ImageGallery
              images={imageGenerationProps.generatedImages}
              error={imageGenerationProps.error}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
