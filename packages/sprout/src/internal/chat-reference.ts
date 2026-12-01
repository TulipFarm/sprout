export const chatReferenceChars = { agent: '@', skill: '/', file: '#' } as const;

export type ChatReferenceKind = keyof typeof chatReferenceChars;
