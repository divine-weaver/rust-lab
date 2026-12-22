import type { Project } from '../lib/types';
import { bittorrent } from './roadmaps/bittorrent';
import { blockchain } from './roadmaps/blockchain';
import { clipboard } from './roadmaps/clipboard';
import { git } from './roadmaps/git';
import { gitstatusd } from './roadmaps/gitstatusd';
import { httpServer } from './roadmaps/http-server';
import { meetingNotes } from './roadmaps/meeting-notes';
import { uutils } from './roadmaps/uutils';
import { shell } from './shell';

export const projects: Project[] = [
  bittorrent,
  shell,
  uutils,
  git,
  clipboard,
  httpServer,
  blockchain,
  meetingNotes,
  gitstatusd,
];
