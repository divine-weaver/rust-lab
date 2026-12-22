import { Facts } from '../../components/Tables';
import type { Project } from '../../lib/types';

export const gitstatusd: Project = {
  slug: 'gitstatusd',
  name: 'gitstatusd',
  blurb: 'The helper that tells your prompt which branch you are on.',
  status: 'for later',
  roadmap: {
    intro:
      "Your prompt shows a branch name. A small helper tells it which one, and that helper doesn't understand repos that use sha256. You write one that does. You start it once you can write Rust without much help, because this one comes with fewer hints.",
    map: [
      ['The prompt', 'Powerlevel10k, in zsh.'],
      ['A question', '"What about this folder?"'],
      ['Your helper', 'Runs all the time, answers fast.'],
      ['The repo', 'Asked through <code>git</code> at first.'],
      ['An answer', 'Branch, changes, ahead and behind.'],
    ],
    focus:
      "Someone else's protocol. The theme won't change for you, so your answers must be exactly what it expects, field by field.",
    planned: [
      {
        title: 'Read a question',
        summary:
          'Two special bytes separate everything. Simulator: cut a stream of bytes into questions.',
        rust: 'bytes, BufRead',
      },
      {
        title: 'Answer with the branch',
        summary: 'Ask `git`, fill in the fields, send them back.',
        rust: 'Command, structs, Display',
      },
      {
        title: 'Plug it in',
        summary: 'Point `GITSTATUS_DAEMON` at your program and open a new terminal.',
        rust: 'debugging a live program',
      },
      {
        title: 'The rest of the picture',
        summary: 'Changed files, ahead and behind, and staying fast in a big repo.',
        rust: 'caching, measuring',
      },
    ],
    extra: [
      {
        title: 'The protocol, checked in its source',
        body: (
          <>
            <Facts
              rows={[
                ['Between questions', 'Byte 30. Between the fields of one question, byte 31.'],
                [
                  'A question',
                  'An id, a folder, and an optional 1 that means "don\'t read the index".',
                ],
                [
                  'An answer',
                  'The same id, then 0 for "not a repo" or 1. After a 1 come the folder, the commit, the branch and more.',
                ],
                [
                  'The catch',
                  'Its description says the commit is 40 hex digits. In a sha256 repo it is 64. Lesson 3 finds out whether the theme minds.',
                ],
              ]}
            />
          </>
        ),
      },
    ],
    done: [
      ['Your prompt works', 'In a normal repo and in a sha256 one.'],
      ['Nobody notices', 'The prompt is as fast as before. You measured it.'],
      ['Mostly alone', 'You wrote it with few hints. That is your evidence for the next level.'],
    ],
    out: 'Reading the repo without `git`. If you did the Git lab, it is a tempting next step.',
    open: [
      ['How far', 'Only the branch, or everything the original reports? Start with the branch.'],
    ],
    first:
      'Read [the issue about sha256 repos](https://github.com/romkatv/gitstatus/issues/411). Then make one with `git init --object-format=sha256 /tmp/s256`, go there, and look at your prompt.',
  },
};
