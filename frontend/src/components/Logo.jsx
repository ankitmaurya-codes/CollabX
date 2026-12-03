import { useTheme } from '../context/ThemeContext';
import logoIcon from '../assets/branding/logo-icon.svg';
import logoDark from '../assets/branding/logo-dark.svg';
import logoLight from '../assets/branding/logo-light.svg';

const Logo = ({ iconOnly = false, className = 'h-9 w-auto' }) => {
  const { isDark } = useTheme();

  if (iconOnly) {
    return (
      <img
        src={logoIcon}
        alt="CollabX Logo"
        className={className}
      />
    );
  }

  return (
    <img
      src={isDark ? logoDark : logoLight}
      alt="CollabX — One Campus. Connected."
      className={className}
    />
  );
};

export default Logo;
