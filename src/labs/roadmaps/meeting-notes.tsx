import { P } from '../../components/Text';
import type { Project } from '../../lib/types';

export const meetingNotes: Project = {
  slug: 'meeting-notes',
  name: 'Meeting-notes tool',
  blurb: 'Record a meeting, transcribe it on your machine, get a .md file.',
  status: 'roadmap',
  roadmap: {
    intro:
      'Press a key, have your meeting, press it again. You get a Markdown file with the transcript. The sound never leaves your machine.',
    map: [
      ['Microphone', 'You.'],
      ['System sound', 'The others.'],
      ['Mix', 'One track, in the format the model wants.'],
      ['Whisper', 'Sound to text, on your machine.'],
      ['Markdown', 'Times and text, ready for notes.'],
    ],
    focus:
      "Never lose the recording. A transcript can be made again, a meeting can't. So sound goes to disk while it is recorded, and everything after that may fail and be repeated.",
    planned: [
      {
        title: 'Sound is a list of numbers',
        summary:
          'Samples, rate, channels. Write a tone to a file and listen to it. Simulator: draw a wave and sample it too slowly.',
        rust: 'numbers, iterators, hound',
      },
      {
        title: 'Record the microphone',
        summary: 'The system calls your code many times a second, and it must never wait.',
        rust: 'cpal, closures, Send',
      },
      {
        title: 'Off the hot path',
        summary:
          'Hand the sound to another thread that writes to disk. Simulator: a writer that is too slow.',
        rust: 'channels, threads',
      },
      {
        title: 'Record the system sound',
        summary: "What the others say, from your desktop's own output.",
        rust: 'PipeWire, cpal devices',
      },
      {
        title: 'Mix and convert',
        summary: 'Two tracks into one, at 16,000 samples per second, one channel.',
        rust: 'resampling, f32',
      },
      {
        title: 'Sound to text',
        summary: 'Call a C++ library from Rust, safely.',
        rust: 'whisper-rs, FFI, unsafe',
      },
      {
        title: 'The finished tool',
        summary: 'One command, a transcript with times, and recovery after a crash.',
        rust: 'clap, error design',
      },
    ],
    extra: [
      {
        title: 'It feeds open source',
        body: (
          <>
            <P text="Bugs you find here can go back to `cpal` and `whisper-rs` as issues or pull requests. Keep a bug log while you work on lessons 2, 4 and 6." />
          </>
        ),
      },
    ],
    done: [
      ['A real meeting', 'One hour, both sides, readable text.'],
      ['Pull the plug', 'Kill it in the middle, and the sound up to that point is still there.'],
      ['It stays local', 'It works with the network switched off.'],
    ],
    out: 'Who said what, live subtitles, and the summary. Claude Code writes the summary from the .md file.',
    open: [
      [
        'Which model',
        'Small is fast and makes more mistakes. We measure on your machine in lesson 6.',
      ],
      [
        'Asking the others',
        'Recording people without telling them is illegal in many places. Should the tool remind you before it starts?',
      ],
    ],
    first:
      'Run `pactl list short sources`. Look for a name that ends in `.monitor`. That is your speakers, offered as something you can record.',
  },
};
