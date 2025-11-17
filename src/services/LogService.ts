
const LogService = {
    logCritical: (error: Error, context?: any) => {
        console.error("CRITICAL ERROR:", error.message, {
            name: error.name,
            stack: error.stack,
            ...context
        });
        // In a real app, this would send logs to a service like Sentry, Datadog, etc.
    },
    logWarning: (message: string, context?: any) => {
        console.warn("WARNING:", message, context);
    },
    logInfo: (message: string, context?: any) => {
        console.log("INFO:", message, context);
    }
};

export default LogService;
