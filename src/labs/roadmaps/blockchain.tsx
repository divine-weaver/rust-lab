import { Table } from '../../components/Tables';
import { P } from '../../components/Text';
import type { Project } from '../../lib/types';

export const blockchain: Project = {
  slug: 'blockchain',
  name: 'Blockchain',
  blurb: 'A small chain with toy coins. Build it, then attack it.',
  status: 'roadmap',
  roadmap: {
    intro:
      'A shared notebook of payments that nobody owns. Everyone has a copy, everyone checks every line, and changing an old page is too expensive to be worth it. You build a small one with toy coins on your own machine. Then you become the attacker.',
    map: [
      ['Transaction', '"I pay you 5", signed.'],
      ['Mempool', 'Waiting for a place in a block.'],
      ['Block', 'Many transactions, and the hash of the block before.'],
      ['Mining', 'Search for a number that makes the hash rare.'],
      ['Nodes', 'Share blocks, and agree on one chain.'],
    ],
    focus:
      'What exactly does each check protect? A signature proves who wrote a payment. It says nothing about whether the payment was already used. Most real bugs live in gaps like that one.',
    planned: [
      {
        title: 'Accounts and payments',
        summary: 'Balances, and rules for a valid payment.',
        rust: 'structs, checked maths, errors',
      },
      {
        title: 'Exact bytes',
        summary:
          'The same payment must always give the same bytes, or hashes and signatures mean nothing.',
        rust: 'encoding, sha2',
      },
      {
        title: 'Signatures',
        summary: 'Prove who sent it. Simulator: change one field and see if anyone notices.',
        rust: 'ed25519-dalek, newtypes',
      },
      {
        title: 'Blocks',
        summary: 'Link them by hash. Simulator: edit an old block and watch the chain break.',
        rust: 'Vec, iterators',
      },
      {
        title: 'Mining',
        summary: 'Find the rare number. Simulator: make it harder and see the time grow.',
        rust: 'threads, atomics',
      },
      {
        title: 'Two chains',
        summary:
          'Two miners finish together. Which chain wins, and what happens to the other? Simulator: a fork and a reorganisation.',
        rust: 'trees with HashMap',
      },
      {
        title: 'The waiting room',
        summary: 'Collect payments, order them, throw out the bad ones.',
        rust: 'BTreeMap, ordering',
      },
      {
        title: 'Nodes that talk',
        summary: 'Several nodes on your machine share blocks over TCP.',
        rust: 'the server from lab 6, channels',
      },
      {
        title: 'Attack it',
        summary: 'Switch off a check, run the attack, write down what happened.',
        rust: 'tests as exploits',
      },
      {
        title: 'Defend it',
        summary: 'Fix each hole, keep the attack as a test, finish the log.',
        rust: 'property tests',
      },
    ],
    extra: [
      {
        title: 'The attack plan',
        body: (
          <>
            <Table
              head={['Attack', 'Works when', 'What stops it']}
              rows={[
                [
                  'Send the same signed payment twice',
                  'Payments have no counter',
                  'A number per account that must go up by one',
                ],
                [
                  'Use it on a second chain',
                  "The signature doesn't name the chain",
                  'Sign a chain id too',
                ],
                ['Change a field after signing', "That field isn't signed", 'Sign every field'],
                ['Pay more than fits in the number', 'The maths wraps around', 'Checked maths'],
                [
                  'Pay two people with the same coins',
                  'The shop trusts a payment with no blocks on top',
                  'Wait for more blocks',
                ],
                [
                  'Rewrite history',
                  'You have most of the mining power',
                  'Nothing in the code. It is only expensive',
                ],
              ]}
            />
            <P text="A Rust detail for the fourth one: by default, too-big numbers panic in a debug build and silently wrap around in a release build. So the bug can hide until you ship." />
          </>
        ),
      },
      {
        title: 'Why it suits you',
        body: (
          <>
            <P text="Checking smart contracts and nodes for this kind of hole is real security work, and a lot of the software in that world is written in Rust. This lab gives you the ground under it." />
          </>
        ),
      },
    ],
    done: [
      ['Three nodes agree', 'You stop one, start it again, and it catches up.'],
      ['Every attack was real', 'It worked first, then you fixed it, and its test stays.'],
      ['A findings log', 'Each entry: the way in, the cause, the effect, the fix.'],
    ],
    out: 'Real coins, real networks, smart contracts, and other ways to agree than mining. If you like the lab, a small smart-contract audit is the natural next one.',
    open: [
      [
        'Smart contracts',
        'A follow-up lab on Solana programs, which are written in Rust, or stop after this one?',
      ],
    ],
    first:
      'In your terminal, run `echo -n "block 1, try 1" | sha256sum`. Change the number until the hash starts with a 0. Then try for 00. Count your tries. You just mined.',
  },
};
