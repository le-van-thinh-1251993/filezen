import { BaseProcessor } from '../../core/base-processor';

export interface PasswordOptions {
    length: number;
    includeUppercase: boolean;
    includeLowercase: boolean;
    includeNumbers: boolean;
    includeSymbols: boolean;
}

export class PasswordProcessor extends BaseProcessor<PasswordOptions, string> {
    async process(options: PasswordOptions): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo mật khẩu...' });

        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

        let charset = '';
        if (options.includeUppercase) charset += uppercase;
        if (options.includeLowercase) charset += lowercase;
        if (options.includeNumbers) charset += numbers;
        if (options.includeSymbols) charset += symbols;

        if (charset.length === 0) {
            throw new Error('At least one character type must be selected');
        }

        const array = new Uint32Array(options.length);
        crypto.getRandomValues(array);

        let password = '';
        for (let i = 0; i < options.length; i++) {
            password += charset[array[i] % charset.length];
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return password;
    }
}
