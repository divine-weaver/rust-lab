# Rust lab

Learn Rust by building nine real tools, in order. Each lab has simulators to play with, hints instead of answers, and a check at the end. Shell is complete. The others are roadmaps until their turn comes.

## Run it

```sh
bun install
bun dev
```

`bun run build` writes a static site to `dist/`.

## Check it

```sh
bun fmt --check
bun lint
bun check
bunx knip
bun test
```

## Where things are

- `src/labs/index.ts`: the list of projects, in order
- `src/labs/roadmaps/`: one file per project that is only planned
- `src/labs/shell/lessons/`: the lessons, mostly content
- `src/labs/shell/logic/`: what the simulators know, in plain TypeScript without React
- `src/labs/shell/sims/`: how the simulators look
- `src/components/`: the shared parts, such as `Steps`, `Quiz`, `Stepper`, `Terminal` and `Terms`
- `src/settings.ts`: the two settings below

## Settings

- `answers`: shows an Answer tab on every step that has an `answer`. No step has one yet.
- `stages`: lists the matching CodeCrafters stages at the end of a lesson.

## Add a lesson

1. Copy a file in `lessons/` and change the content. Text props understand `` `code` ``, `**bold**` and `[links](https://example.com)`.
2. Need a simulator? Write a function in `logic/` that returns a list of frames, each with a `say` text. Test it. Then show the frames with `Stepper`.
3. Add the lesson to the `lessons` list of its project. Navigation, numbering and the page tests follow from that list.

To turn a roadmap into a lab, give the project its own folder and replace `planned` with `lessons`.
