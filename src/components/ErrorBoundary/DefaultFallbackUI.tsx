
import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const DefaultFallbackUI: React.FC<{ error: Error; resetError: () => void }> = ({ error, resetError }) => (
    <div className="m-4 card-bg border border-color text-primary p-6 rounded-lg text-center fade-in">
        <AlertTriangle size={40} className="mx-auto text-secondary mb-4"/>
        <h1 className="text-xl font-bold">An Unexpected Error Occurred</h1>
        <p className="text-secondary mt-2">Something went wrong. Our team has been notified, and we are looking into it.</p>
        <pre className="text-secondary/70 text-xs mt-4 p-2 bg-background-primary rounded-md whitespace-pre-wrap word-break-break-all">
            {error.message}
        </pre>
        <button onClick={resetError} className="mt-6 bg-accent-secondary text-black font-bold py-2 px-6 rounded-md transition-colors hover:scale-105">
            Try to Recover
        </button>
    </div>
);
