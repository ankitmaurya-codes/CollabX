import Logo from './Logo';

const LoadingScreen = ({ message = 'Connecting campus ecosystem...' }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-app text-maintext px-4">
      <div className="cx-card px-8 py-8 flex flex-col items-center gap-4 max-w-sm w-full text-center">
        <Logo className="h-11 w-auto animate-pulse" />
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-sm text-muted font-medium">{message}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
