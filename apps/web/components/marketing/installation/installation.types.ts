export interface InstallationFeature {
    title: string;
    description: string;
}

export interface TerminalLine {
    type: 'command' | "success" | "info";
    value: string;
}