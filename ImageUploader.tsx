
import React from 'react';
import { ImageFile, ModelCategory, KidsGender } from '../types';

interface ImageUploaderProps {
  // State
  clothingImage: ImageFile | null;
  modelImage: ImageFile | null;
  modelCategory: ModelCategory;
  kidsGender: KidsGender;
  changePose: boolean;
  changeBackground: boolean;
  customPrompt: string;
  isLoading: boolean;
  hasGeneratedImages: boolean;

  // Setters
  setClothingImage: React.Dispatch<React.SetStateAction<ImageFile | null>>;
  setModelImage: React.Dispatch<React.SetStateAction<ImageFile | null>>;
  setModelCategory: (value: ModelCategory) => void;
  setKidsGender: (value: KidsGender) => void;
  setChangePose: (value: boolean) => void;
  setChangeBackground: (value: boolean) => void;
  setCustomPrompt: (value: string) => void;
  
  // Handlers
  handleFileChange: (setter: React.Dispatch<React.SetStateAction<ImageFile | null>>, event: React.ChangeEvent<HTMLInputElement>) => void;
  onGenerate: () => void;
  onReset: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = (props) => {
  const {
    clothingImage, modelImage,
    modelCategory, kidsGender,
    changePose, changeBackground, customPrompt,
    isLoading, hasGeneratedImages,
    setClothingImage, setModelImage,
    setModelCategory, setKidsGender,
    setChangePose, setChangeBackground, setCustomPrompt,
    handleFileChange,
    onGenerate, onReset
  } = props;

  const SingleImageInput = ({ image, setter, id, label, optional = false }: { image: ImageFile | null, setter: React.Dispatch<React.SetStateAction<ImageFile | null>>, id: string, label: string, optional?: boolean }) => (
    <div className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${image ? 'border-green-400' : 'border-gray-300 hover:border-indigo-400'}`}>
      {image ? (
        <div className="relative group">
          <img src={image.previewUrl} alt={label} className="max-h-40 mx-auto rounded-md" />
          <button
            onClick={() => setter(null)}
            className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all"
            aria-label={`Remove ${label}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div>
          <label htmlFor={id} className="cursor-pointer text-indigo-600 hover:text-indigo-500 font-medium focus-within:outline-none">
            <span>Select image</span>
            <input id={id} type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={(e) => handleFileChange(setter, e)} />
          </label>
          <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP</p>
          {optional && <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">Optional</span>}
        </div>
      )}
    </div>
  );


  const Toggle = ({ checked, onChange, label }: { checked: boolean, onChange: (checked: boolean) => void, label: string }) => (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="font-medium text-gray-700">{label}</span>
      <div className="relative">
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div className={`block w-14 h-8 rounded-full transition-colors ${checked ? 'bg-indigo-600' : 'bg-gray-200'}`}></div>
        <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${checked ? 'transform translate-x-6' : ''}`}></div>
      </div>
    </label>
  );

  const CategoryButton = ({ value, label, current, onClick }: { value: string, label: string, current: string, onClick: (v: any) => void }) => (
    <button
      onClick={() => onClick(value)}
      className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
        current === value
          ? 'bg-indigo-600 text-white shadow-sm'
          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg sticky top-8 space-y-6">
      
      {/* SECTION 1: TARGET MODEL */}
      <div>
        <h2 className="text-lg font-semibold mb-3 text-gray-800">1. Target Model</h2>
        <div className="space-y-3">
          <div className="flex space-x-2">
            <CategoryButton value="women" label="Women" current={modelCategory} onClick={setModelCategory} />
            <CategoryButton value="men" label="Men" current={modelCategory} onClick={setModelCategory} />
            <CategoryButton value="kids" label="Kids" current={modelCategory} onClick={setModelCategory} />
          </div>
          
          {modelCategory === 'kids' && (
             <div className="flex space-x-2 pl-1 border-l-2 border-indigo-100 mt-2">
               <CategoryButton value="girl" label="Girl" current={kidsGender} onClick={setKidsGender} />
               <CategoryButton value="boy" label="Boy" current={kidsGender} onClick={setKidsGender} />
             </div>
          )}
        </div>
      </div>

      {/* SECTION 2: UPLOAD ASSETS */}
      <div>
        <h2 className="text-lg font-semibold mb-2 text-gray-800">2. Upload Assets</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Clothing Image (Required)</label>
            <p className="text-xs text-gray-500 mb-2">Upload a single item or a full outfit set (e.g., Top & Shorts).</p>
            <SingleImageInput image={clothingImage} setter={setClothingImage} id="clothing-upload" label="Clothing" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model Image (Optional)</label>
             <p className="text-xs text-gray-500 mb-2">If skipped, an AI model will be generated based on your selection above.</p>
            <SingleImageInput image={modelImage} setter={setModelImage} id="model-upload" label="Model" optional />
          </div>
        </div>
      </div>
      
      {/* SECTION 3: CUSTOMIZE */}
      <div>
        <h2 className="text-lg font-semibold mb-3 text-gray-800">3. Customize Photoshoot</h2>
        <div className="p-4 bg-gray-50 rounded-lg border">
            <Toggle checked={changePose} onChange={setChangePose} label="Change Pose" />
            <p className="text-xs text-gray-500 mt-2">
              {modelImage 
                ? "The AI will generate a new pose while preserving the model's identity." 
                : "The AI will generate creative/dynamic poses instead of standard studio poses."}
            </p>
        </div>
         <div className="p-4 bg-gray-50 rounded-lg border mt-4">
            <Toggle checked={changeBackground} onChange={setChangeBackground} label="Change Background" />
             <p className="text-xs text-gray-500 mt-2">
               {modelImage
                ? "The AI will replace the background with a professional setting."
                : "The AI will place the model in a lifestyle/scenic setting instead of a plain studio."}
             </p>
        </div>
        <div className="mt-4">
            <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-700 mb-1">Custom Prompt (Optional)</label>
            <textarea
                id="custom-prompt"
                rows={3}
                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="e.g., cinematic lighting, summer collection vibe, urban street style..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
            />
        </div>
      </div>

      {/* SECTION 4: GENERATE */}
      <div>
         <h2 className="text-lg font-semibold mb-2 text-gray-800">4. Generate</h2>
         <button
            onClick={onGenerate}
            disabled={!clothingImage || isLoading}
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            aria-label="Generate photoshoot"
        >
            {isLoading ? 'Generating...' : 'Generate 4 Variations'}
        </button>
      </div>

      {hasGeneratedImages && !isLoading && (
        <div>
            <h2 className="text-lg font-semibold mt-4 mb-2 text-gray-800">5. Start Over</h2>
            <button
            onClick={onReset}
            className="w-full bg-gray-200 text-gray-800 font-bold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
            >
            Reset All
            </button>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
