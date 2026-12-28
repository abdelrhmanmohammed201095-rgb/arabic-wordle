// Only أ إ آ collapse to ا. ء ؤ ئ ة ه ى ي stay distinct.
export const normalize = s => s.replace(/[أإآ]/g, 'ا');
export const LETTERS = new Set('ابتثجحخدذرزسشصضطظعغفقكلمنهويءؤئةى');
