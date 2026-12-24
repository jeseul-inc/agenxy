// jsdom ships no types; the tests use only this much of it.
declare module 'jsdom' {
  export class JSDOM {
    constructor(html?: string, options?: { contentType?: string });
    window: { document: Document; DOMParser: typeof DOMParser };
  }
}
