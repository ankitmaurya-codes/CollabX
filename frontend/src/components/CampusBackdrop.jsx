import campusPhoto from '../assets/illustrations/indian-campus.jpg';
import { useTheme } from '../context/ThemeContext';

/**
 * Subtle, bounded atmospheric campus backdrop.
 * Renders only in a limited region behind main header/hero content with soft blur,
 * dark navy translucent overlay, and smooth gradient fade into the app background.
 */
const CampusBackdrop = ({ variant = 'header' }) => {
  const { isDark } = useTheme();

  const containerClasses =
    variant === 'hero'
      ? 'pointer-events-none select-none absolute top-0 left-0 right-0 h-[500px] sm:h-[600px] overflow-hidden z-0'
      : 'pointer-events-none select-none absolute top-0 left-0 right-0 h-[340px] sm:h-[400px] overflow-hidden z-0';

  return (
    <div aria-hidden="true" className={containerClasses}>
      <img
        src={campusPhoto}
        alt=""
        className={`w-full h-full object-cover object-center blur-[6px] scale-105 transition-opacity duration-300 ${
          isDark ? 'opacity-70 brightness-95' : 'opacity-30'
        }`}
      />

      {/* Single translucent navy/light tint + smooth gradient fade into --bg-app */}
      {isDark ? (
        <>
          <div className="absolute inset-0 bg-[#080F1E]/45" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,15,30,0.22) 0%, rgba(8,15,30,0.52) 55%, #080F1E 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 72% 28%, rgba(59,130,246,0.16) 0%, rgba(8,15,30,0.35) 75%)',
            }}
          />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[#F5F8FC]/45" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(245,248,252,0.25) 0%, rgba(245,248,252,0.60) 60%, #F5F8FC 100%)',
            }}
          />
        </>
      )}
    </div>
  );
};

export default CampusBackdrop;
