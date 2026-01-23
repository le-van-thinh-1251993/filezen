import { BaseProcessor } from '../../core/base-processor';

export interface CoverLetterData {
    applicantName: string;
    applicantAddress: string;
    applicantPhone: string;
    applicantEmail: string;
    companyName: string;
    companyAddress: string;
    hiringManager: string;
    position: string;
    experience: string;
    skills: string;
    motivation: string;
}

export class CoverLetterProcessor extends BaseProcessor<CoverLetterData, string> {
    async process(data: CoverLetterData): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo thư xin việc...' });

        const today = new Date().toLocaleDateString('vi-VN');

        const letter = `
${data.applicantName}
${data.applicantAddress}
${data.applicantPhone}
${data.applicantEmail}

${today}

${data.hiringManager}
${data.companyName}
${data.companyAddress}

Kính gửi ${data.hiringManager},

Tôi viết thư này để bày tỏ sự quan tâm của mình đối với vị trí ${data.position} tại ${data.companyName}. Với ${data.experience} kinh nghiệm trong lĩnh vực này, tôi tin rằng mình có thể đóng góp giá trị đáng kể cho đội ngũ của quý công ty.

Trong quá trình làm việc, tôi đã phát triển các kỹ năng sau: ${data.skills}. Những kỹ năng này đã giúp tôi thành công trong các dự án trước đây và tôi tin rằng chúng sẽ rất hữu ích cho vị trí ${data.position}.

${data.motivation}

Tôi rất mong được cơ hội thảo luận thêm về cách tôi có thể đóng góp cho ${data.companyName}. Xin vui lòng liên hệ với tôi qua số điện thoại ${data.applicantPhone} hoặc email ${data.applicantEmail}.

Trân trọng,
${data.applicantName}
    `.trim();

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return letter;
    }
}
