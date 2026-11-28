import type { ReactElement } from 'react';

type ListenerEntry = {
  listener: EventListenerOrEventListenerObject;
  capture: boolean;
};

export class MiniEvent {
  type: string;
  bubbles: boolean;
  cancelable: boolean;
  defaultPrevented = false;
  cancelBubble = false;
  target: unknown = null;
  currentTarget: unknown = null;
  key?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;

  constructor(
    type: string,
    init?: {
      bubbles?: boolean;
      cancelable?: boolean;
      key?: string;
      ctrlKey?: boolean;
      metaKey?: boolean;
      altKey?: boolean;
      shiftKey?: boolean;
    }
  ) {
    this.type = type;
    this.bubbles = init?.bubbles ?? false;
    this.cancelable = init?.cancelable ?? false;
    this.key = init?.key;
    this.ctrlKey = init?.ctrlKey;
    this.metaKey = init?.metaKey;
    this.altKey = init?.altKey;
    this.shiftKey = init?.shiftKey;
  }

  preventDefault(): void {
    if (this.cancelable) {
      this.defaultPrevented = true;
    }
  }

  stopPropagation(): void {
    this.cancelBubble = true;
  }

  stopImmediatePropagation(): void {
    this.cancelBubble = true;
  }
}

export class MiniNode {
  nodeType: number;
  tagName: string;
  localName: string;
  nodeName: string;
  ownerDocument: MiniDocument;
  parentNode: MiniNode | null = null;
  childNodes: MiniNode[] = [];
  attributes = new Map<string, string>();
  style: Record<string, string> = {};
  returnValue = '';
  namespaceURI = 'http://www.w3.org/1999/xhtml';

  private _nodeValue = '';
  private _value = '';
  private _checked = false;
  private _open = false;
  private _listeners = new Map<string, ListenerEntry[]>();

  constructor(nodeType: number, tagName: string, ownerDocument: MiniDocument, value = '') {
    this.nodeType = nodeType;
    this.tagName = tagName.toUpperCase();
    this.localName = tagName.toLowerCase();
    this.nodeName = nodeType === 3 ? '#text' : nodeType === 8 ? '#comment' : this.tagName;
    this.ownerDocument = ownerDocument;
    this._nodeValue = value;
  }

  get parentElement(): MiniNode | null {
    return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
  }

  get children(): MiniNode[] {
    return this.childNodes.filter((c) => c.nodeType === 1);
  }

  get firstChild(): MiniNode | null {
    return this.childNodes[0] ?? null;
  }

  get lastChild(): MiniNode | null {
    return this.childNodes[this.childNodes.length - 1] ?? null;
  }

  get nextSibling(): MiniNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx >= 0 && idx + 1 < this.parentNode.childNodes.length
      ? this.parentNode.childNodes[idx + 1]
      : null;
  }

  get previousSibling(): MiniNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx > 0 ? this.parentNode.childNodes[idx - 1] : null;
  }

  get nodeValue(): string {
    return this._nodeValue;
  }

  set nodeValue(v: string) {
    this._nodeValue = v == null ? '' : String(v);
  }

  get data(): string {
    return this._nodeValue;
  }

  set data(v: string) {
    this._nodeValue = v == null ? '' : String(v);
  }

  get textContent(): string {
    if (this.nodeType === 3 || this.nodeType === 8) {
      return this._nodeValue;
    }
    return this.childNodes.map((c) => c.textContent).join('');
  }

  set textContent(v: string) {
    if (this.nodeType === 3 || this.nodeType === 8) {
      this._nodeValue = v == null ? '' : String(v);
      return;
    }
    for (const c of this.childNodes) {
      c.parentNode = null;
    }
    this.childNodes = [];
    const str = v == null ? '' : String(v);
    if (str.length > 0) {
      const txt = this.ownerDocument.createTextNode(str);
      txt.parentNode = this;
      this.childNodes.push(txt);
    }
    this.ownerDocument._notifyObservers(this);
  }

  get id(): string {
    return this.attributes.get('id') ?? '';
  }

  set id(v: string) {
    this.setAttribute('id', v);
  }

  get className(): string {
    return this.attributes.get('class') ?? '';
  }

  set className(v: string) {
    this.setAttribute('class', v);
  }

  get htmlFor(): string {
    return this.attributes.get('for') ?? '';
  }

  set htmlFor(v: string) {
    this.setAttribute('for', v);
  }

  get tabIndex(): number {
    const attr = this.attributes.get('tabindex');
    if (attr !== undefined) {
      const parsed = Number(attr);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    if (['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A'].includes(this.tagName)) return 0;
    return -1;
  }

  set tabIndex(v: number) {
    this.setAttribute('tabindex', String(v));
  }

  get disabled(): boolean {
    return this.attributes.has('disabled');
  }

  set disabled(v: boolean) {
    if (v) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  get hidden(): boolean {
    return this.attributes.has('hidden');
  }

  set hidden(v: boolean) {
    if (v) this.setAttribute('hidden', '');
    else this.removeAttribute('hidden');
  }

  get open(): boolean {
    return this._open || this.attributes.has('open');
  }

  set open(v: boolean) {
    this._open = Boolean(v);
    if (this._open) this.attributes.set('open', '');
    else this.attributes.delete('open');
  }

  get value(): string {
    if (this.tagName === 'OPTION') {
      return this.attributes.has('value') ? (this.attributes.get('value') ?? '') : this.textContent;
    }
    if (this.tagName === 'SELECT') {
      if (this._value) return this._value;
      const first = this.options[0];
      return first ? first.value : '';
    }
    return this._value;
  }

  set value(v: string) {
    this._value = v == null ? '' : String(v);
    if (this.tagName === 'OPTION') {
      this.attributes.set('value', this._value);
    }
  }

  get checked(): boolean {
    return this._checked;
  }

  set checked(v: boolean) {
    this._checked = Boolean(v);
  }

  get options(): MiniNode[] {
    return this.querySelectorAll('option');
  }

  get length(): number {
    return this.tagName === 'SELECT' ? this.options.length : 0;
  }

  get selectedIndex(): number {
    if (this.tagName !== 'SELECT') return -1;
    const opts = this.options;
    const idx = opts.findIndex((o) => o.value === this._value);
    return idx >= 0 ? idx : opts.length > 0 ? 0 : -1;
  }

  set selectedIndex(idx: number) {
    const opts = this.options;
    if (idx >= 0 && idx < opts.length) {
      this._value = opts[idx].value;
    }
  }

  get defaultValue(): string {
    return this.attributes.get('value') ?? '';
  }

  set defaultValue(v: string) {
    this.attributes.set('value', String(v));
  }

  setAttribute(name: string, value: string): void {
    const key = name.toLowerCase();
    const val = String(value);
    this.attributes.set(key, val);
    if (key === 'open') this._open = true;
    if (key === 'value' && this.tagName !== 'SELECT') this._value = val;
  }

  setAttributeNS(_ns: string | null, name: string, value: string): void {
    this.setAttribute(name, value);
  }

  getAttribute(name: string): string | null {
    const key = name.toLowerCase();
    return this.attributes.has(key) ? (this.attributes.get(key) ?? '') : null;
  }

  removeAttribute(name: string): void {
    const key = name.toLowerCase();
    this.attributes.delete(key);
    if (key === 'open') this._open = false;
  }

  hasAttribute(name: string): boolean {
    return this.attributes.has(name.toLowerCase());
  }

  appendChild<T extends MiniNode>(child: T): T {
    if (child.parentNode) {
      child.parentNode.removeChild(child);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    this.ownerDocument._notifyObservers(this);
    return child;
  }

  insertBefore<T extends MiniNode>(newNode: T, refNode: MiniNode | null): T {
    if (!refNode) return this.appendChild(newNode);
    if (newNode.parentNode) {
      newNode.parentNode.removeChild(newNode);
    }
    const idx = this.childNodes.indexOf(refNode);
    newNode.parentNode = this;
    if (idx === -1) {
      this.childNodes.push(newNode);
    } else {
      this.childNodes.splice(idx, 0, newNode);
    }
    this.ownerDocument._notifyObservers(this);
    return newNode;
  }

  removeChild<T extends MiniNode>(child: T): T {
    const idx = this.childNodes.indexOf(child);
    if (idx >= 0) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
      this.ownerDocument._notifyObservers(this);
    }
    return child;
  }

  replaceChild<T extends MiniNode>(newChild: MiniNode, oldChild: T): T {
    const idx = this.childNodes.indexOf(oldChild);
    if (idx >= 0) {
      if (newChild.parentNode) newChild.parentNode.removeChild(newChild);
      newChild.parentNode = this;
      oldChild.parentNode = null;
      this.childNodes[idx] = newChild;
      this.ownerDocument._notifyObservers(this);
    }
    return oldChild;
  }

  remove(): void {
    if (this.parentNode) {
      this.parentNode.removeChild(this);
    }
  }

  contains(other: MiniNode | null): boolean {
    let cur: MiniNode | null = other;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  showModal(): void {
    this.open = true;
  }

  close(returnValue?: string): void {
    if (returnValue !== undefined) this.returnValue = returnValue;
    this.open = false;
    this.dispatchEvent(new MiniEvent('close', { bubbles: false }));
  }

  focus(): void {
    const prev = this.ownerDocument.activeElement;
    if (prev === this) return;
    if (prev) {
      prev.dispatchEvent(new MiniEvent('focusout', { bubbles: true }));
      prev.dispatchEvent(new MiniEvent('blur', { bubbles: false }));
    }
    this.ownerDocument.activeElement = this;
    this.dispatchEvent(new MiniEvent('focusin', { bubbles: true }));
    this.dispatchEvent(new MiniEvent('focus', { bubbles: false }));
  }

  blur(): void {
    if (this.ownerDocument.activeElement === this) {
      this.ownerDocument.activeElement = this.ownerDocument.body;
      this.dispatchEvent(new MiniEvent('focusout', { bubbles: true }));
      this.dispatchEvent(new MiniEvent('blur', { bubbles: false }));
    }
  }

  click(): void {
    this.dispatchEvent(new MiniEvent('click', { bubbles: true, cancelable: true }));
  }

  getBoundingClientRect() {
    return { left: 0, top: 0, right: 120, bottom: 40, width: 120, height: 40, x: 0, y: 0 };
  }

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions
  ): void {
    if (!listener) return;
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const list = this._listeners.get(type) ?? [];
    if (!list.some((e) => e.listener === listener && e.capture === capture)) {
      list.push({ listener, capture });
      this._listeners.set(type, list);
    }
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions
  ): void {
    if (!listener) return;
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const list = this._listeners.get(type);
    if (!list) return;
    this._listeners.set(
      type,
      list.filter((e) => !(e.listener === listener && e.capture === capture))
    );
  }

  dispatchEvent(event: MiniEvent | Event): boolean {
    const ev = event as MiniEvent;
    if (!ev.target) ev.target = this;

    const path: MiniNode[] = [];
    let cur: MiniNode | null = this;
    while (cur) {
      path.push(cur);
      cur = cur.parentNode;
    }
    // Also allow document & window dispatch for top-level listeners
    const fullPath: (MiniNode | MiniDocument | MiniWindow)[] = [...path];
    if (!fullPath.includes(this.ownerDocument)) {
      fullPath.push(this.ownerDocument);
    }

    // Capture phase (top -> target)
    for (let i = fullPath.length - 1; i >= 0; i--) {
      if (ev.cancelBubble) break;
      const node = fullPath[i];
      ev.currentTarget = node;
      if (node instanceof MiniNode) {
        node._invokeListeners(ev, true);
      } else if (node instanceof MiniDocument) {
        node._invokeListeners(ev, true);
      }
    }

    // Bubble phase (target -> top)
    for (let i = 0; i < fullPath.length; i++) {
      if (ev.cancelBubble) break;
      if (i > 0 && !ev.bubbles) break;
      const node = fullPath[i];
      ev.currentTarget = node;
      if (node instanceof MiniNode) {
        node._invokeListeners(ev, false);
      } else if (node instanceof MiniDocument) {
        node._invokeListeners(ev, false);
      }
    }

    if (
      ev.bubbles &&
      !ev.cancelBubble &&
      typeof window !== 'undefined' &&
      (window as unknown) instanceof MiniWindow
    ) {
      ev.currentTarget = window;
      (window as unknown as MiniWindow)._invokeListeners(ev, false);
    }

    return !ev.defaultPrevented;
  }

  _invokeListeners(ev: MiniEvent, capture: boolean): void {
    const list = this._listeners.get(ev.type);
    if (!list) return;
    for (const entry of list.slice()) {
      if (entry.capture !== capture) continue;
      if (typeof entry.listener === 'function') {
        entry.listener.call(this, ev as unknown as Event);
      } else {
        entry.listener.handleEvent(ev as unknown as Event);
      }
    }
  }

  matches(selector: string): boolean {
    return matchesSelectorList(this, selector);
  }

  querySelector(selector: string): MiniNode | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector: string): MiniNode[] {
    const out: MiniNode[] = [];
    const visit = (node: MiniNode) => {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (matchesSelectorList(child, selector)) {
            out.push(child);
          }
          visit(child);
        }
      }
    };
    visit(this);
    return out;
  }
}

function splitTopLevelCommas(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let inQuotes: string | null = null;
  let start = 0;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (inQuotes) {
      if (ch === inQuotes) inQuotes = null;
      continue;
    }
    if (ch === '"' || ch === "'") inQuotes = ch;
    else if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      parts.push(selector.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(selector.slice(start).trim());
  return parts.filter(Boolean);
}

function matchesCompound(el: MiniNode, compound: string): boolean {
  if (el.nodeType !== 1) return false;
  let rest = compound.trim();
  if (!rest) return false;

  // Tag at start
  const tagMatch = rest.match(/^([a-zA-Z0-9_-]+|\*)/);
  if (tagMatch) {
    const tag = tagMatch[1];
    if (tag !== '*' && el.localName !== tag.toLowerCase()) return false;
    rest = rest.slice(tag.length);
  }

  while (rest.length > 0) {
    if (rest.startsWith('#')) {
      const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
      if (!m) return false;
      if (el.id !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest.startsWith('.')) {
      const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
      if (!m) return false;
      const classes = el.className.split(/\s+/).filter(Boolean);
      if (!classes.includes(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest.startsWith('[')) {
      const closeIdx = rest.indexOf(']');
      if (closeIdx === -1) return false;
      const expr = rest.slice(1, closeIdx).trim();
      rest = rest.slice(closeIdx + 1);
      const eqIdx = expr.indexOf('=');
      if (eqIdx === -1) {
        if (!el.hasAttribute(expr)) return false;
      } else {
        const attrName = expr.slice(0, eqIdx).trim();
        let expected = expr.slice(eqIdx + 1).trim();
        if (
          (expected.startsWith('"') && expected.endsWith('"')) ||
          (expected.startsWith("'") && expected.endsWith("'"))
        ) {
          expected = expected.slice(1, -1);
        }
        const actual = el.getAttribute(attrName);
        if (actual !== expected) return false;
      }
    } else if (rest.startsWith(':not(')) {
      let depth = 0;
      let endIdx = -1;
      for (let i = 4; i < rest.length; i++) {
        if (rest[i] === '(') depth++;
        else if (rest[i] === ')') {
          depth--;
          if (depth === 0) {
            endIdx = i;
            break;
          }
        }
      }
      if (endIdx === -1) return false;
      const inner = rest.slice(5, endIdx);
      rest = rest.slice(endIdx + 1);
      if (matchesSelectorList(el, inner)) return false;
    } else {
      return false;
    }
  }
  return true;
}

function matchesComplex(el: MiniNode, complex: string): boolean {
  const parts = complex.trim().split(/\s+/);
  if (parts.length === 0) return false;
  if (!matchesCompound(el, parts[parts.length - 1])) return false;
  let cur: MiniNode | null = el.parentElement;
  for (let i = parts.length - 2; i >= 0; i--) {
    while (cur && !matchesCompound(cur, parts[i])) {
      cur = cur.parentElement;
    }
    if (!cur) return false;
    cur = cur.parentElement;
  }
  return true;
}

function matchesSelectorList(el: MiniNode, selector: string): boolean {
  return splitTopLevelCommas(selector).some((part) => matchesComplex(el, part));
}

export class MiniDocument extends MiniNode {
  documentElement: MiniNode;
  head: MiniNode;
  body: MiniNode;
  activeElement: MiniNode | null = null;
  title = '';
  private _observers = new Set<MiniMutationObserver>();

  constructor() {
    super(9, '#document', null as unknown as MiniDocument);
    this.ownerDocument = this;
    this.documentElement = new MiniNode(1, 'html', this);
    this.head = new MiniNode(1, 'head', this);
    this.body = new MiniNode(1, 'body', this);
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
    this.childNodes.push(this.documentElement);
    this.documentElement.parentNode = this;
    this.activeElement = this.body;
  }

  createElement(tag: string): MiniNode {
    return new MiniNode(1, tag, this);
  }

  createElementNS(ns: string, tag: string): MiniNode {
    const node = new MiniNode(1, tag, this);
    node.namespaceURI = ns;
    return node;
  }

  createTextNode(text: string): MiniNode {
    return new MiniNode(3, '#text', this, text);
  }

  createComment(text: string): MiniNode {
    return new MiniNode(8, '#comment', this, text);
  }

  getElementById(id: string): MiniNode | null {
    return this.querySelector(`#${id}`);
  }

  _registerObserver(obs: MiniMutationObserver): void {
    this._observers.add(obs);
  }

  _unregisterObserver(obs: MiniMutationObserver): void {
    this._observers.delete(obs);
  }

  _notifyObservers(target: MiniNode): void {
    for (const obs of this._observers) {
      obs._trigger(target);
    }
  }
}

class MiniMutationObserver {
  private _cb: MutationCallback;
  private _targets = new Set<MiniNode>();

  constructor(cb: MutationCallback) {
    this._cb = cb;
  }

  observe(target: MiniNode): void {
    this._targets.add(target);
    target.ownerDocument._registerObserver(this);
  }

  disconnect(): void {
    for (const t of this._targets) {
      t.ownerDocument._unregisterObserver(this);
    }
    this._targets.clear();
  }

  takeRecords(): MutationRecord[] {
    return [];
  }

  _trigger(mutatedNode: MiniNode): void {
    for (const target of this._targets) {
      if (target.contains(mutatedNode)) {
        this._cb([], this as unknown as MutationObserver);
        break;
      }
    }
  }
}

class MiniResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

class MiniStorage implements Storage {
  private _map = new Map<string, string>();

  get length(): number {
    return this._map.size;
  }

  clear(): void {
    this._map.clear();
  }

  getItem(key: string): string | null {
    return this._map.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this._map.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this._map.delete(key);
  }

  setItem(key: string, value: string): void {
    this._map.set(key, String(value));
  }
}

class MiniWindow {
  document: MiniDocument;
  navigator = { maxTouchPoints: 0, userAgent: 'node-minidom' };
  localStorage = new MiniStorage();
  HTMLElement = MiniNode;
  HTMLDialogElement = MiniNode;
  HTMLIFrameElement = class MiniHTMLIFrameElement extends MiniNode {};
  HTMLButtonElement = MiniNode;
  HTMLInputElement = MiniNode;
  HTMLSelectElement = MiniNode;
  Element = MiniNode;
  Node = MiniNode;
  MutationObserver = MiniMutationObserver;
  ResizeObserver = MiniResizeObserver;
  setTimeout = globalThis.setTimeout.bind(globalThis);
  clearTimeout = globalThis.clearTimeout.bind(globalThis);
  setInterval = globalThis.setInterval.bind(globalThis);
  clearInterval = globalThis.clearInterval.bind(globalThis);
  private _listeners = new Map<string, ListenerEntry[]>();

  constructor(doc: MiniDocument) {
    this.document = doc;
  }

  getComputedStyle() {
    return { direction: 'ltr' };
  }

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions
  ): void {
    if (!listener) return;
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const list = this._listeners.get(type) ?? [];
    if (!list.some((e) => e.listener === listener && e.capture === capture)) {
      list.push({ listener, capture });
      this._listeners.set(type, list);
    }
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions
  ): void {
    if (!listener) return;
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const list = this._listeners.get(type);
    if (!list) return;
    this._listeners.set(
      type,
      list.filter((e) => !(e.listener === listener && e.capture === capture))
    );
  }

  dispatchEvent(event: MiniEvent): boolean {
    this._invokeListeners(event, false);
    return !event.defaultPrevented;
  }

  _invokeListeners(ev: MiniEvent, capture: boolean): void {
    const list = this._listeners.get(ev.type);
    if (!list) return;
    for (const entry of list.slice()) {
      if (entry.capture !== capture) continue;
      if (typeof entry.listener === 'function') {
        entry.listener.call(this, ev as unknown as Event);
      } else {
        entry.listener.handleEvent(ev as unknown as Event);
      }
    }
  }
}

let singletonDoc: MiniDocument | null = null;
let singletonWin: MiniWindow | null = null;

export function ensureMiniDomGlobals(): { document: MiniDocument; window: MiniWindow } {
  if (!singletonDoc || !singletonWin) {
    singletonDoc = new MiniDocument();
    singletonWin = new MiniWindow(singletonDoc);
  }

  const g = globalThis as Record<string, unknown>;
  g.IS_REACT_ACT_ENVIRONMENT = true;
  g.window = singletonWin;
  g.document = singletonDoc;
  g.navigator = singletonWin.navigator;
  g.localStorage = singletonWin.localStorage;
  g.HTMLElement = singletonWin.HTMLElement;
  g.HTMLDialogElement = singletonWin.HTMLDialogElement;
  g.HTMLIFrameElement = singletonWin.HTMLIFrameElement;
  g.HTMLButtonElement = singletonWin.HTMLButtonElement;
  g.HTMLInputElement = singletonWin.HTMLInputElement;
  g.HTMLSelectElement = singletonWin.HTMLSelectElement;
  g.Element = singletonWin.Element;
  g.Node = singletonWin.Node;
  g.MutationObserver = singletonWin.MutationObserver;
  g.ResizeObserver = singletonWin.ResizeObserver;
  g.getComputedStyle = singletonWin.getComputedStyle.bind(singletonWin);

  return { document: singletonDoc, window: singletonWin };
}

// Install globals immediately before react-dom/client evaluates `canUseDOM`
ensureMiniDomGlobals();

import { act } from 'react';
import { createRoot } from 'react-dom/client';

export interface MountedMiniDom {
  container: MiniNode;
  document: MiniDocument;
  window: MiniWindow;
  unmount: () => Promise<void>;
  rerender: (nextEl: ReactElement) => Promise<void>;
  query: (selector: string) => MiniNode | null;
  queryAll: (selector: string) => MiniNode[];
  text: () => string;
}

export async function mountMiniDom(element: ReactElement): Promise<MountedMiniDom> {
  const { document: doc, window: win } = ensureMiniDomGlobals();
  const container = doc.createElement('div');
  container.id = 'e2e-root';
  doc.body.appendChild(container);
  const root = createRoot(container as unknown as Element);

  await act(async () => {
    root.render(element);
  });

  return {
    container,
    document: doc,
    window: win,
    unmount: async () => {
      await act(async () => {
        root.unmount();
      });
      container.remove();
      doc.activeElement = doc.body;
    },
    rerender: async (nextEl: ReactElement) => {
      await act(async () => {
        root.render(nextEl);
      });
    },
    query: (selector: string) => container.querySelector(selector),
    queryAll: (selector: string) => container.querySelectorAll(selector),
    text: () => container.textContent,
  };
}

export async function clickElement(el: MiniNode): Promise<void> {
  await act(async () => {
    el.focus();
    el.dispatchEvent(new MiniEvent('click', { bubbles: true, cancelable: true }));
  });
}

export async function changeInputOrSelect(el: MiniNode, value: string): Promise<void> {
  await act(async () => {
    const protoSetter = Object.getOwnPropertyDescriptor(MiniNode.prototype, 'value')?.set;
    if (protoSetter) {
      protoSetter.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new MiniEvent('input', { bubbles: true, cancelable: true }));
    el.dispatchEvent(new MiniEvent('change', { bubbles: true, cancelable: true }));
  });
}

export async function submitFormElement(formOrChild: MiniNode): Promise<void> {
  await act(async () => {
    let form: MiniNode | null = formOrChild;
    while (form && form.tagName !== 'FORM') {
      form = form.parentNode;
    }
    const target = form ?? formOrChild;
    target.dispatchEvent(new MiniEvent('submit', { bubbles: true, cancelable: true }));
  });
}

export async function dispatchCancelEvent(dialog: MiniNode): Promise<MiniEvent> {
  const ev = new MiniEvent('cancel', { bubbles: false, cancelable: true });
  await act(async () => {
    dialog.dispatchEvent(ev);
  });
  return ev;
}

export async function dispatchKeyDown(
  el: MiniNode,
  key: string,
  opts?: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; shiftKey?: boolean }
): Promise<MiniEvent> {
  const ev = new MiniEvent('keydown', {
    bubbles: true,
    cancelable: true,
    key,
    ...opts,
  });
  await act(async () => {
    el.dispatchEvent(ev);
  });
  return ev;
}

export function clearMiniStorage(): void {
  const { window: win } = ensureMiniDomGlobals();
  win.localStorage.clear();
}
