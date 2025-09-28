export interface SolBuilderConfig {
    name: string;              // Application name
    version: string;           // Version of your SolBuilder config format
    developedBy: string;       // Author
    mode: 'dark' | 'light';
    color: string;
    enableAI: boolean;
    openAIKey?: string;         // API key or placeholder
    apps: AppInstance[];       // List of apps
    workflows: WorkFlow[];     // List of workflows
}

export interface AppInstance {
    id: string; // unique ID for reference in workflows
    type: 'build' | 'serve' | 'server';
    appname: string; // must be unique across all apps
    description?: string;
    executionPath: string;
    stringMatchForConfirm: string;
    isRunThroughScriptFile?: boolean;
    linuxScript?: string;   // full script text
    windowScript?: string;  // full script text
    logpath?:string;
}

export interface WorkFlow {
    id: string; // unique ID
    name: string; // must be unique across all workflows
    description?: string;
    runSequentially: boolean;
    steps: WorkFlowStep[];
}

export interface WorkFlowStep {
    id: string; // step ID
    order: number;
    appRefId: string; // references AppInstance.id
    waitForCompletion?: boolean;
    retries?: number;
}
