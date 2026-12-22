import { code } from '../../../lib/markup';
import type { Message } from '../../../lib/types';

interface Entry {
  name: string;
  folder?: boolean;
  mode: string;
}

export interface SearchFrame extends Message {
  at: number;
  checked: { path: string; hit: boolean }[];
}

export const DISK: Record<string, Entry[]> = {
  '/usr/local/bin': [
    { name: 'notes', folder: true, mode: 'drwxr-xr-x' },
    { name: 'deploy', mode: '-rw-r--r--' },
  ],
  '/usr/bin': [
    { name: 'ls', mode: '-rwxr-xr-x' },
    { name: 'deploy', mode: '-rwxr-xr-x' },
    { name: 'python3', mode: '-rwxr-xr-x' },
  ],
  '/opt/tools': [{ name: 'notes', mode: '-rwxr-xr-x' }],
  '/tmp/drop': [{ name: 'ls', mode: '-rwxrwxrwx' }],
};

function check(folder: string, name: string): Message & { hit: boolean } {
  const path = code(`${folder}/${name}`);
  const entry = DISK[folder]?.find((item) => item.name === name);
  if (!entry) {
    return {
      hit: false,
      say: `${path}: nothing there. \`metadata\` gives an error, and that just means "next folder".`,
    };
  }
  if (entry.folder) return { hit: false, say: `${path} exists, but it is a folder. Skip it.` };
  if (!entry.mode.includes('x')) {
    return { hit: false, say: `${path} is a file, but it has no \`x\` bit. Skip it.` };
  }
  if (folder === '/tmp/drop') {
    return {
      hit: true,
      bad: true,
      say: `Found ${path}. It is a file, it has \`x\`, and it is whatever the last person put in \`/tmp/drop\`. The real one in /usr/bin was never reached.`,
    };
  }
  return {
    hit: true,
    say: `Found ${path}. A file with an \`x\` bit. Stop here, the other folders don't matter.`,
  };
}

export function searchPath(folders: string[], name: string): SearchFrame[] {
  const frames: SearchFrame[] = [
    {
      at: -1,
      checked: [],
      say: `Looking for ${code(name)}. It has no slash in it, so the shell uses PATH.`,
    },
  ];
  const checked: SearchFrame['checked'] = [];
  for (const [at, folder] of folders.entries()) {
    const { hit, say, bad } = check(folder, name);
    checked.push({ path: `${folder}/${name}`, hit });
    frames.push({ at, checked: [...checked], say, bad });
    if (hit) return frames;
  }
  frames.push({
    at: -1,
    checked,
    say: `Every folder was checked. The answer is nothing, so the shell says ${code(`${name}: not found`)}.`,
  });
  return frames;
}
