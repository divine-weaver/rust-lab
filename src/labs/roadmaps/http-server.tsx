import { Table } from '../../components/Tables';
import { P } from '../../components/Text';
import type { Project } from '../../lib/types';

export const httpServer: Project = {
  slug: 'http-server',
  name: 'HTTP server',
  blurb: 'Accept connections, serve many clients, survive bad ones.',
  status: 'roadmap',
  roadmap: {
    intro:
      "In BitTorrent you called others. Now others call you. You write a server from a bare socket: it understands requests, serves files, handles many clients at once, and doesn't fall over when one of them is hostile.",
    map: [
      ['Listen', 'Wait at a port.'],
      ['Accept', 'One new connection per client.'],
      ['Read', 'Bytes to a request, piece by piece.'],
      ['Decide', 'Which page, which file, which error.'],
      ['Answer', 'Status, headers, body.'],
    ],
    focus:
      "Many clients at once. This is where you meet threads, and where Rust's ownership rules pay off: the compiler refuses to let two threads change the same thing without a lock.",
    planned: [
      {
        title: 'One caller, one answer',
        summary: 'Listen, accept, say 200, hang up.',
        rust: 'TcpListener',
      },
      {
        title: 'Read the request',
        summary:
          'The first line and the headers. Data arrives in pieces of any size. Simulator: the network cuts your request in odd places.',
        rust: 'BufRead, parsing, enums',
      },
      {
        title: 'Routes and bodies',
        summary: 'Echo, headers, and uploads with a known length.',
        rust: 'HashMap, match',
      },
      {
        title: 'Serving files',
        summary: 'And refusing `../../etc/passwd`. Simulator: try to escape the folder.',
        rust: 'Path, canonicalize',
      },
      {
        title: 'Many clients',
        summary:
          'A thread each, then a fixed team of workers. Simulator: one slow client, with and without workers.',
        rust: 'threads, channels, Arc, Mutex',
      },
      {
        title: 'Keep the line open',
        summary: 'Several requests on one connection, and knowing when to hang up.',
        rust: 'loops, timeouts',
      },
      {
        title: 'Smaller answers',
        summary: 'Gzip, when the client says it understands it.',
        rust: 'flate2, negotiation',
      },
      {
        title: 'Attack it, then finish',
        summary:
          'Slow requests, endless headers, false lengths, escaping paths. Fix each one and keep a test.',
        rust: 'limits, tests',
      },
    ],
    extra: [
      {
        title: 'The attack lesson',
        body: (
          <>
            <Table
              head={['You send', 'A naive server', 'The fix']}
              rows={[
                [
                  'One byte every 10 seconds',
                  'Loses a worker for each such client',
                  'A time limit per request',
                ],
                ['A header that never ends', 'Fills its memory', 'A size limit'],
                ['A length of 4 GB', 'Makes the buffer', 'Check before you reserve'],
                [
                  '`/files/../../etc/passwd`',
                  'Serves it',
                  'Resolve the path, then check it is still inside',
                ],
              ]}
            />
            <P text="Only ever against your own server, on your own machine." />
          </>
        ),
      },
      {
        title: 'Against the CodeCrafters list',
        body: (
          <>
            <P text="All 14 stages: the base, compression and persistent connections. The attack lesson is extra." />
          </>
        ),
      },
    ],
    done: [
      ['A browser likes it', 'It shows a page with images from your server.'],
      ['A slow client hurts nobody', 'Others still get their answer at once.'],
      ['Your own attacks fail', 'Each one has a test.'],
    ],
    out: 'HTTPS, HTTP/2, async Rust and frameworks. After this lab you will understand what a framework does for you.',
    open: [
      [
        'Async',
        'We use threads, because they are easier to see. An extra lesson could rewrite one part with tokio afterwards. Do you want it?',
      ],
    ],
    first:
      'Run `nc -l 8080` in one terminal and open `http://localhost:8080/hello` in your browser. Read what arrives. That is what you have to parse. Then type an answer by hand.',
  },
};
