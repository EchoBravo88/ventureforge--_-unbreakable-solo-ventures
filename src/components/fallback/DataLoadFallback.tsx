
import React from 'react';
import { DatabaseZap } from 'lucide-react';

export const DataLoadFallback: React.FC<{ error: Error, resetError: () => void }> = ({ error, resetError }) => (
    <div className="m-4 card-bg border border-yellow-400 text-primary p-6 rounded-lg text-center fade-in">
        <DatabaseZap size={40} className="mx-auto text-yellow-400 mb-4"/>
        <h1 className="text-xl font-bold">Data Loading Failed</h1>
        <p className="text-secondary mt-2">There was an issue fetching essential data. This could be a temporary problem or an authentication issue.</p>
        <pre className="text-yellow-400/70 text-xs mt-4 p-2 bg-background-primary rounded-md">{error.message}</pre>
        <button onClick={resetError} className="mt-6 bg-accent text-black font-bold py-2 px-6 rounded-md transition-colors hover:bg-accent-hover">
            Retry
        </button>
    </div>
);
