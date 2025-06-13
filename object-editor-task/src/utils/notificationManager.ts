// src/utils/notificationManager.ts

export class NotificationManager {
    private static instance: NotificationManager;
    private notificationElement!: HTMLDivElement;

    private constructor() {
        this.createNotificationElement();
    }

    static getInstance(): NotificationManager {
        if (!NotificationManager.instance) {
            NotificationManager.instance = new NotificationManager();
        }
        return NotificationManager.instance;
    }

    private createNotificationElement(): void {
        this.notificationElement = document.createElement('div');
        this.notificationElement.id = 'notification';
        this.notificationElement.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 200, 0, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 6px;
            z-index: 1000;
            display: none;
            box-shadow: 0 4px 12px rgba(0, 200, 0, 0.4);
            font-family: Arial, sans-serif;
            font-size: 14px;
        `;
        document.body.appendChild(this.notificationElement);
    }

    show(message: string, isError: boolean = false, duration: number = 3000): void {
        this.notificationElement.textContent = message;
        this.notificationElement.style.background = isError 
            ? 'rgba(200, 0, 0, 0.9)' 
            : 'rgba(0, 200, 0, 0.9)';
        this.notificationElement.style.boxShadow = isError
            ? '0 4px 12px rgba(200, 0, 0, 0.4)'
            : '0 4px 12px rgba(0, 200, 0, 0.4)';
        this.notificationElement.style.display = 'block';
        
        setTimeout(() => {
            this.notificationElement.style.display = 'none';
        }, duration);
    }

    success(message: string, duration?: number): void {
        this.show(message, false, duration);
    }

    error(message: string, duration?: number): void {
        this.show(message, true, duration);
    }
}