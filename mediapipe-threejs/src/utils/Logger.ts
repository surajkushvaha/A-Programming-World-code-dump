
export default class LoggerUtil {
    private isDebugModeOn = false;
    public setDebugMode(value: boolean) {
        this.isDebugModeOn = value;
    }

    public log(...args: any[]) {
        if (!this.isDebugModeOn) return;
        const functionName = this.getFunctionName();
        const formattedMessage = this.messageFromFunction(functionName);
        console.log(`[LOG] ${formattedMessage} `, ...args);
    }
    public error(...args: any[]) {
        if (!this.isDebugModeOn) return;
        const functionName = this.getFunctionName();
        const formattedMessage = this.messageFromFunction(functionName);
        console.error(`[ERROR] ${formattedMessage} `, ...args);
    }
    public warn(...args: any[]) {
        if (!this.isDebugModeOn) return;
        const functionName = this.getFunctionName();
        const formattedMessage = this.messageFromFunction(functionName);
        console.warn(`[WARN] ${formattedMessage} `, ...args);
    }
    public info(...args: any[]) {
        if (!this.isDebugModeOn) return;
        const functionName = this.getFunctionName();
        const formattedMessage = this.messageFromFunction(functionName);
        console.info(`[INFO] ${formattedMessage} `, ...args);
    }

    private messageFromFunction(functionName: string) {
        return `[${functionName}]`;
    }

    private getFunctionName(): string {
        const stack = new Error().stack;
        if (stack) {
            const stackLines = stack.split("\n");
            if (stackLines.length > 3) {
                const functionName = stackLines[3].trim().split(" ")[1];
                return functionName;
            }
        }
        return "Unknown Function";
    }
}

export const logger = new LoggerUtil();