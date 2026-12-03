import { useState, useEffect } from 'react';
import fallbackIcon from '../assets/icons/campus-node.svg';

const SmartImage = ({
  src,
  alt,
  fallbackSrc,
  className = 'w-full h-full object-cover',
}) => {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc || fallbackIcon);

  useEffect(() => {
    setImgSrc(src || fallbackSrc || fallbackIcon);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (fallbackSrc && imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    } else if (imgSrc !== fallbackIcon) {
      setImgSrc(fallbackIcon);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt || 'CollabX resource'}
      loading="lazy"
      onError={handleError}
      className={className}
    />
  );
};

export default SmartImage;
