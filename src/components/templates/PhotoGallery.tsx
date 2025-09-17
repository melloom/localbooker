import React, { useState } from 'react';

interface PhotoGalleryProps {
  businessData: any;
  currentTemplate: string;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  businessData,
  currentTemplate
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [likedPhotos, setLikedPhotos] = useState<Set<string>>(new Set());

  if (!businessData?.page_show_photo_gallery) {
    return null;
  }

  // Only show photos if they have been uploaded to the database

  const handleLikePhoto = (photoId: string) => {
    const newLikedPhotos = new Set(likedPhotos);
    if (newLikedPhotos.has(photoId)) {
      newLikedPhotos.delete(photoId);
    } else {
      newLikedPhotos.add(photoId);
    }
    setLikedPhotos(newLikedPhotos);
  };

  const handlePhotoClick = (photo: any) => {
    setSelectedPhoto(photo);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPhoto(null);
  };

  // Only use uploaded photos from the database
  const displayPhotos = businessData?.gallery_photos || [];

  // Don't render the gallery if no photos are uploaded
  if (displayPhotos.length === 0) {
    return null;
  }

  return (
    <>
      <div className="relative z-10 -mt-8 mb-8">
        <div className="max-w-6xl mx-auto px-4">
          {/* Photo Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {displayPhotos.map((photo: any) => (
              <div 
                key={photo.id} 
                className="group relative aspect-square bg-white/10 backdrop-blur-sm rounded-lg overflow-hidden hover:scale-105 transition-all duration-300 cursor-pointer"
                onClick={() => handlePhotoClick(photo)}
              >
                <img
                  src={photo.url}
                  alt={photo.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Like Button */}
                <div className="absolute top-2 right-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLikePhoto(photo.id);
                    }}
                    className={`p-2 rounded-full transition-all duration-200 ${
                      likedPhotos.has(photo.id)
                        ? 'bg-red-500 text-white shadow-lg'
                        : 'bg-white/80 text-gray-700 hover:bg-white'
                    }`}
                  >
                    <svg 
                      className={`w-4 h-4 ${likedPhotos.has(photo.id) ? 'fill-current' : 'fill-none'}`} 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                      />
                    </svg>
                  </button>
                </div>
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="text-center text-white">
                    <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                    <p className="text-sm font-medium">View Photo</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* View All Photos Button */}
          <div className="text-center mt-6">
            <button 
              className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg hover:bg-white/30 transition-all duration-300 border border-white/30 hover:border-white/50"
              onClick={() => setShowModal(true)}
            >
              🖼️ View All Photos
            </button>
          </div>
        </div>
      </div>

      {/* Photo Modal */}
      {showModal && selectedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="relative">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.name}
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
              
              {/* Photo Info */}
              <div className="absolute bottom-4 left-4 right-4 bg-black/70 text-white p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPhoto.name}</h3>
                    <p className="text-sm text-gray-300">
                      Uploaded on {new Date(selectedPhoto.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleLikePhoto(selectedPhoto.id)}
                    className={`p-3 rounded-full transition-all duration-200 ${
                      likedPhotos.has(selectedPhoto.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    <svg 
                      className={`w-6 h-6 ${likedPhotos.has(selectedPhoto.id) ? 'fill-current' : 'fill-none'}`} 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}; 