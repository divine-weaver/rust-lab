import type { Message } from '../../../lib/types';

interface SignalCase extends Message {
  label: string;
  shell: { text: string; look: 'on' | 'err' };
  child: { text: string; look: 'err' | 'plain' };
}

export const SIGNALS: SignalCase[] = [
  {
    label: 'No handler',
    shell: { text: 'ended by the signal', look: 'err' },
    child: { text: 'ended by the signal', look: 'err' },
    bad: true,
    say: 'Both had the normal behaviour, which is to end. You are thrown out of your own shell.',
  },
  {
    label: 'Shell ignores it',
    shell: { text: 'still here', look: 'on' },
    child: { text: 'still running', look: 'err' },
    bad: true,
    say: 'The shell survives. But "ignore" is passed on through exec, so `sleep` ignores it too. Now Ctrl-C does nothing at all.',
  },
  {
    label: 'Shell handles it',
    shell: { text: 'still here, ran an empty handler', look: 'on' },
    child: { text: 'ended by the signal', look: 'plain' },
    say: 'The shell survives, and exec put the child back to normal, so it ends. This is what you want.',
  },
];
