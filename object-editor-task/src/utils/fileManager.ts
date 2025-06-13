// src/utils/fileManager.ts

export class FileManager {
    /**
     * Save text content to a downloadable file
     */
    static saveToFile(content: string, filename?: string): void {
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const defaultFilename = `scene_${timestamp}.json`;
        
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename || defaultFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Copy content to clipboard
     */
    static async saveToClipboard(content: string): Promise<void> {
        try {
            await navigator.clipboard.writeText(content);
        } catch (error) {
            throw new Error('Failed to copy to clipboard');
        }
    }

    /**
     * Load content from file using file picker
     */
    static loadFromFile(): Promise<string> {
        return new Promise((resolve, reject) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            
            input.onchange = (event) => {
                const file = (event.target as HTMLInputElement).files?.[0];
                if (!file) {
                    reject(new Error('No file selected'));
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const result = e.target?.result;
                    if (typeof result === 'string') {
                        resolve(result);
                    } else {
                        reject(new Error('Failed to read file'));
                    }
                };
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsText(file);
            };
            
            input.oncancel = () => reject(new Error('File selection cancelled'));
            input.click();
        });
    }

    /**
     * Load content from clipboard
     */
    static async loadFromClipboard(): Promise<string> {
        try {
            return await navigator.clipboard.readText();
        } catch (error) {
            throw new Error('Failed to read from clipboard');
        }
    }
}