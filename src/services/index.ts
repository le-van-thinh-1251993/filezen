// Consolidated service exports. Provide both named exports and a default
// grouped export (`services`) for convenience.
import { excelService } from './excel';
import { imageService } from './image';
import { pdfService, mergePdfService } from './pdf';
import { textService } from './text';
import { wordService } from './word';

export { excelService, imageService, pdfService, mergePdfService, textService, wordService };

const services = {
	excelService,
	imageService,
	pdfService,
	textService,
	wordService,
};

export default services;
