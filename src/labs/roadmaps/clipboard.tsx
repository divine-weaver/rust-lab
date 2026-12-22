import { P, Rich } from '../../components/Text';
import type { Project } from '../../lib/types';

export const clipboard: Project = {
  slug: 'clipboard',
  name: 'Clipboard manager',
  blurb: 'Your clipboard history, one shortcut or command away.',
  status: 'roadmap',
  roadmap: {
    intro:
      "Everything you copy, kept in one history. You open it from the terminal or with a shortcut, type a few letters, press Enter, and it's back on your clipboard.",
    map: [
      ['Any app', 'You press copy.'],
      ['Watcher', 'Hears about it and asks for the content.'],
      ['Store', 'Keeps it, without doubles.'],
      ['Socket', 'The door other programs knock on.'],
      ['Terminal and popup', 'Search, pick, copy back.'],
    ],
    focus:
      'A program that never ends. Your shell waited for you. This one waits for two things at once, the clipboard and the socket, and must still be healthy next week.',
    planned: [
      {
        title: 'What a clipboard is',
        summary:
          'On Wayland nothing is stored: the app you copied from hands the data over when someone pastes. Simulator: close that app too early.',
        rust: 'a crate, reading its source',
      },
      {
        title: 'The watcher',
        summary: 'A tiny program that prints every copy.',
        rust: 'iterating over events, bytes',
      },
      {
        title: 'The store',
        summary: 'Skip doubles, keep the order, survive a reboot.',
        rust: 'serde or a database, Hash',
      },
      {
        title: 'The daemon',
        summary:
          'One program in the background, and a socket to talk to it. Simulator: two clients at once.',
        rust: 'UnixListener, threads, Arc and Mutex',
      },
      {
        title: 'The commands',
        summary: '`clip list`, `clip search`, `clip copy 3`, and pipes in and out.',
        rust: 'clap, stdin',
      },
      {
        title: 'The picker',
        summary: 'Full screen, keyboard only, search while you type.',
        rust: 'ratatui, state and drawing',
      },
      {
        title: 'Living with it',
        summary: 'Start at login, a KDE shortcut, never save a password. Then a week of real use.',
        rust: 'systemd user service',
      },
    ],
    extra: [
      {
        title: 'Version 1',
        body: (
          <>
            <ol className="numbered">
              <li>
                <Rich text="Save text copies, skip doubles, keep them after a reboot." />
              </li>
              <li>
                <Rich text="Search and pick with the keyboard only." />
              </li>
              <li>
                <Rich text="Pin, delete, clear all." />
              </li>
              <li>
                <Rich text="Never save what a password manager marks as secret." />
              </li>
            </ol>
            <P text="Ideas for later: collections per project or box, transforms like base64 and URL decode, templates, self-deleting entries, images and encryption. Nothing here is fixed yet." />
          </>
        ),
      },
      {
        title: 'What is known to work',
        body: (
          <>
            <P
              text={
                "KDE Plasma on Wayland offers the interface that lets a background program see the clipboard (`zwlr_data_control_manager_v1`). The crate [wl-clipboard-rs](https://github.com/YaLTeR/wl-clipboard-rs) supports it and now includes a watcher, so you don't have to write the Wayland part. The two haven't been run together yet. Lesson 2 does that."
              }
            />
          </>
        ),
      },
    ],
    done: [
      ['You use it', 'It replaced Klipper for a week.'],
      ['It restarts', 'After a reboot it runs, and your history is there.'],
      ['Secrets stay out', 'A password copied from your password manager never reaches the disk.'],
    ],
    out: 'Syncing between machines, X11, and a graphical window.',
    open: [
      [
        'Popup',
        'A small terminal window opened by a KDE shortcut, or a real graphical window? I suggest the terminal.',
      ],
      ['Features', 'Which of the later ones belong in version 1? I suggest only pipes.'],
      ['Name', '`clip` is a placeholder.'],
      [
        'Storage',
        'A simple file or SQLite. Decide in lesson 3, when you know what you search for.',
      ],
    ],
    first:
      "Copy some text from an editor, close the editor, then paste somewhere else. Then switch off Klipper's history and try again. If the result differs, you have found out what a clipboard manager is really for.",
  },
};
