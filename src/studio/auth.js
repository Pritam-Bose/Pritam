const KEY = 'studio-auth';

export const isStudioAuthed = () => sessionStorage.getItem(KEY) === '1';

export const setStudioAuthed = () => sessionStorage.setItem(KEY, '1');