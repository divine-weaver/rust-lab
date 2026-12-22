import { Table } from '../../components/Tables';
import { P } from '../../components/Text';
import type { Project } from '../../lib/types';

export const git: Project = {
  slug: 'git',
  name: 'Git',
  blurb: 'Read and write a real .git folder, then clone from a server.',
  status: 'roadmap',
  roadmap: {
    intro:
      "Under all its commands, Git is a box of objects, and each object's name is the hash of its content. You write a program that reads and writes that box, and the real `git` must accept what you made.",
    map: [
      ['Blob', 'The content of one file.'],
      ['Tree', 'A folder: names that point to blobs and trees.'],
      ['Commit', 'A tree, its parent, and a message.'],
      ['Branch', "A small file with a commit's name in it."],
      ['Server', 'Sends many objects in one pack.'],
    ],
    focus:
      "Exact bytes. One wrong byte gives a different hash, and Git won't find your object. You met this with the info hash in BitTorrent.",
    planned: [
      {
        title: 'The box',
        summary:
          'What is in `.git`, and making an empty one. Simulator: a commit pulled apart into its objects.',
        rust: 'fs, paths',
      },
      {
        title: 'Read a blob',
        summary: 'Unpack it, check the header, print it.',
        rust: 'flate2, the Read trait',
      },
      {
        title: 'Write a blob',
        summary: 'Header, hash, compress, store. Same name as real Git gives.',
        rust: 'sha1, Write, generics',
      },
      {
        title: 'Read a tree',
        summary: 'Text and raw bytes mixed in one format. Simulator: walk the bytes.',
        rust: 'slices, iterators, lifetimes',
      },
      {
        title: 'Write a tree',
        summary: 'Go through a folder, deepest first.',
        rust: 'recursion, sorting',
      },
      {
        title: 'Write a commit',
        summary:
          'Link it to its parent and move the branch. Simulator: change one old file and watch every later name change.',
        rust: 'building text, time',
      },
      {
        title: 'Clone',
        summary: 'Ask a server, receive a pack, rebuild objects from differences.',
        rust: 'HTTP, a bigger parser',
      },
    ],
    extra: [
      {
        title: 'Where it leads',
        body: (
          <>
            <Table
              head={['Here', 'Later']}
              rows={[
                [
                  'A name is a hash of the content',
                  'Blockchain: blocks point at each other the same way',
                ],
                [
                  'Finding the current branch',
                  '`gitstatusd` does exactly this, many times a second',
                ],
              ]}
            />
          </>
        ),
      },
      {
        title: 'Against the CodeCrafters list',
        body: (
          <>
            <P text="Seven stages, one per lesson. The last one is as much work as the first six together, so you can stop after lesson 6 and still have something complete." />
          </>
        ),
      },
    ],
    done: [
      ['Git agrees with you', '`git log` and `git fsck` accept a commit your program wrote.'],
      ['You can explain it', 'Why changing one old commit changes every commit after it.'],
    ],
    out: 'Merging, diffs, the staging area, and pushing.',
    open: [
      [
        'sha256 repos',
        'The `gitstatusd` lab is about them. We could support both hash lengths from the start. It costs little if we decide before lesson 3.',
      ],
      ['Clone', 'Do it now, or come back after the HTTP server?'],
    ],
    first:
      'In any repo of yours, run `git cat-file -p HEAD`, then the same with the tree name it shows, then with a blob name from that. You just walked the whole map by hand.',
  },
};
