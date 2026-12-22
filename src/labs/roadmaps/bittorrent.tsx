import { Table } from '../../components/Tables';
import { P } from '../../components/Text';
import type { Project } from '../../lib/types';

export const bittorrent: Project = {
  slug: 'bittorrent',
  name: 'BitTorrent',
  blurb: 'Finish the client: every piece, one real file on disk.',
  status: 'lesson 7 is next',
  active: true,
  roadmap: {
    intro:
      'You already have most of a working client. It reads a torrent, finds peers, shakes hands, and downloads one piece with a checked hash. One lesson is left before it saves a real file.',
    map: [
      ['Torrent file', 'Facts about the download, and a hash per piece.'],
      ['Tracker', 'Tells you who has the file.'],
      ['Peer', 'Shakes hands, then sends blocks.'],
      ['Pieces', 'Blocks put together and checked.'],
      ['File', 'All pieces, in order, on disk.'],
    ],
    focus:
      'Finish lesson 7 before you open the Shell. It is short, and it closes the loop: from a torrent to a file you can open.',
    planned: [
      { title: 'Parsing a torrent file', summary: 'Bytes to structs with serde.', rust: 'done' },
      { title: 'The info hash', summary: 'The fingerprint that names a torrent.', rust: 'done' },
      {
        title: 'Asking the tracker',
        summary: 'An HTTP request, and peers packed in 6 bytes each.',
        rust: 'done',
      },
      { title: 'The handshake', summary: '68 bytes that say "same torrent?".', rust: 'done' },
      { title: 'Peer messages from zero', summary: 'Length, id, payload.', rust: 'done' },
      { title: 'Interested and unchoke', summary: 'Wait for your turn.', rust: 'done' },
      { title: 'Downloading a piece', summary: 'Blocks, then a SHA-1 check.', rust: 'done' },
      { title: 'The whole file', summary: 'Every piece, one file on disk.', rust: 'next' },
    ],
    extra: [
      {
        title: 'Where these lessons are',
        body: (
          <P text="They were written before this site and live with the BitTorrent code. Open the HTML files there. They can move in here later." />
        ),
      },
      {
        title: 'What comes back later',
        body: (
          <>
            <Table
              head={['You built', 'You need it again in']}
              rows={[
                ['Length, then payload, over TCP', 'HTTP server, blockchain nodes'],
                ['SHA-1 over exact bytes', 'Git objects, blockchain blocks'],
                ['A size limit on what a stranger sends', 'Everything with a socket'],
              ]}
            />
          </>
        ),
      },
    ],
    done: [
      ['The file is real', '`/tmp/sample.txt` exists and is 92,063 bytes.'],
      ['You can explain it', 'Why a hash per piece lets you download from strangers.'],
    ],
    out: 'Seeding, magnet links, and several peers at once. The last one is a good project to come back to after the HTTP server, because that is where you learn threads.',
    first:
      'Open lesson 7 and play with its first simulator until you can say why the pieces can simply be added one after the other.',
  },
};
