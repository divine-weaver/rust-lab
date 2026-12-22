import './setup';
import { afterEach, describe, expect, test } from 'bun:test';

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { App } from '../src/App';
import { projects } from '../src/labs';

const routes = projects.flatMap(({ slug, lessons = [] }) => [
  slug,
  ...lessons.map((lesson) => `${slug}/${lesson.slug}`),
]);

let root: Root | undefined;

function open(route: string): HTMLElement {
  window.location.hash = `#/${route}`;
  const container = document.createElement('div');
  document.body.append(container);
  const created = createRoot(container);
  root = created;
  act(() => created.render(<App />));
  return container;
}

const click = (element: Element | undefined) => act(() => (element as HTMLElement).click());
const buttons = (within: Element, name?: string) =>
  [...within.querySelectorAll('button')].filter((item) => !name || item.textContent === name);

afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

function finish(lab: Element) {
  let frames = 0;
  for (;;) {
    const next = buttons(lab, 'Next')[0];
    if (!next || next.disabled) return frames;
    click(next);
    frames++;
    expect(lab.querySelector('.status')?.textContent?.length).toBeGreaterThan(5);
    expect(frames).toBeLessThan(100);
  }
}

describe.each(['', ...routes])('page /%s', (route) => {
  test('has a title, and every link inside the site leads somewhere', () => {
    const page = open(route);
    expect(page.querySelector('h1')?.textContent).not.toBe('There is no page here');
    expect(page.textContent).not.toMatch(/undefined|NaN|\[object/);
    const links = [...page.querySelectorAll('a')].map((link) => link.getAttribute('href') ?? '');
    for (const href of links) {
      if (href.startsWith('#/')) expect(['', ...routes]).toContain(href.slice(2));
      else expect(href).toStartWith('https://');
    }
  });
});

const lessons = routes.filter((route) => route.includes('/'));

describe.each(lessons)('lesson /%s', (route) => {
  test('every simulator runs to its end for every choice', () => {
    const page = open(route);
    for (const lab of page.querySelectorAll('.lab:not(.quiz)')) {
      finish(lab);
      const choices = buttons(lab).length;
      for (let i = 0; i < choices; i++) {
        const choice = buttons(lab)[i];
        if (choice && !choice.disabled) click(choice);
        finish(lab);
      }
      expect(lab.textContent).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  test('steps open one tab at a time, without an answer tab', () => {
    const page = open(route);
    for (const step of page.querySelectorAll('.steps > li')) {
      expect(buttons(step).map((item) => item.textContent)).toEqual(['Nudge', 'Hint', 'Shape']);
      for (const tab of buttons(step)) {
        click(tab);
        expect(step.querySelectorAll('.pane')).toHaveLength(1);
      }
      expect(step.querySelector('pre')?.textContent).toBeTruthy();
    }
  });

  test('the quiz has exactly one right option', () => {
    const quiz = open(route).querySelector('.quiz');
    if (!quiz) throw new Error('no quiz');
    const right = buttons(quiz).filter((option) => {
      click(option);
      return option.className === 'yes';
    });
    expect(right).toHaveLength(1);
  });
});

test('picking the same choice again starts over', () => {
  const lab = open('shell/04-running-a-program').querySelector('.lab');
  if (!lab) throw new Error('no simulator');
  finish(lab);
  click(buttons(lab, 'It works')[0]);
  expect(lab.textContent).toContain('1 / 6');
});

test('an unknown address says so', () => {
  expect(open('shell/nope').textContent).toContain('There is no page here');
});
