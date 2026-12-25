export const chatReferenceChars = { agent: '@', member: '@', skill: '/', file: '#' } as const;

export type ChatReferenceKind = keyof typeof chatReferenceChars;
