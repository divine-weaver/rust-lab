import type { ComponentType, ReactNode } from 'react';

export interface Message {
  say: string;
  bad?: boolean;
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  rust: string;
  stages?: string[];
  Body: ComponentType;
}

interface PlannedLesson {
  title: string;
  summary: string;
  rust: string;
}

interface Roadmap {
  intro: string;
  map: [name: string, text: string][];
  focus: string;
  planned?: PlannedLesson[];
  extra?: { title: string; body: ReactNode }[];
  done: [name: string, text: string][];
  out: string;
  open?: [name: string, text: string][];
  first: string;
}

export interface Project {
  slug: string;
  name: string;
  blurb: string;
  status: string;
  active?: boolean;
  roadmap: Roadmap;
  lessons?: Lesson[];
}
