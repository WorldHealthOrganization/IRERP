// diff.d.ts
declare module 'diff' {
  export interface Change {
    added?: boolean;
    removed?: boolean;
    value: string;
    count?: number;
  }

  export interface BestPath {
    newPos: number;
    components: Change[];
  }

  export interface ParserOptions {
    ignoreWhitespace?: boolean;
    ignoreCase?: boolean;
  }

  export function diffChars(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffWords(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffWordsWithSpace(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffLines(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffTrimmedLines(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffSentences(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffCss(
    oldStr: string,
    newStr: string,
    options?: ParserOptions,
  ): Change[];

  export function diffJson(
    oldObj: object | string,
    newObj: object | string,
    options?: ParserOptions,
  ): Change[];

  export function diffArrays<T>(
    oldArr: T[],
    newArr: T[],
    options?: ParserOptions,
  ): Array<Change & { value: T[] }>;

  export function createTwoFilesPatch(
    oldFileName: string,
    newFileName: string,
    oldStr: string,
    newStr: string,
    oldHeader?: string,
    newHeader?: string,
    options?: ParserOptions,
  ): string;

  export function createPatch(
    fileName: string,
    oldStr: string,
    newStr: string,
    oldHeader?: string,
    newHeader?: string,
    options?: ParserOptions,
  ): string;

  export function applyPatch(
    source: string,
    patch: string,
    options?: ParserOptions,
  ): string | false;

  export function parsePatch(patch: string): unknown[];

  export function applyPatches(
    patches: unknown[],
    options: {
      loadFile: (
        index: number,
        callback: (err: unknown, data: string) => void,
      ) => void;
      patched: (index: number, content: string) => void;
      complete: (err?: unknown) => void;
    },
  ): void;

  export function convertChangesToDMP(
    changes: Change[],
  ): Array<[number, string]>;
  export function convertChangesToXML(changes: Change[]): string;
}
