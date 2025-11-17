
import React from 'react';
import { WifiOff } from 'lucide-react';

export const NetworkFallback: React.FC<{ error: Error, resetError: () => void }> = ({ error, resetError }) => (
    <div className="m-4 card-bg border border-danger-color text-primary p-6 rounded-lg text-center fade-in">
        <WifiOff size={40} className="mx-auto text-danger-color mb-4"/>
        <h1 className="text-xl font-bold">Network Connection Issue</h1>
        <p className="text-secondary mt-2">We're having trouble connecting to our services. Please check your internet connection and try again.</p>
        <pre className="text-danger-color/70 text-xs mt-4 p-2 bg-background-primary rounded-md">{error.message}</pre>
        <button onClick={resetError} className="mt-6 bg-accent text-black font-bold py-2 px-6 rounded-md transition-colors hover:bg-accent-hover">
            Try Again
        </button>
    </div>
);
