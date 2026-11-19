"use client";

import { type CSSProperties, type MouseEvent, type PointerEvent, useRef, useState } from "react";
import styles from "./scene-toy.module.css";

const props = {
  5: [
    { name: "Orange cone", shape: "cone", color: "#e6853a" },
    { name: "Blue ball", shape: "ball", color: "#294ed6" },
    { name: "Pink bobbin", shape: "bobbin", color: "#e9a5ba" },
  ],
  10: [
    { name: "Red apple", shape: "apple", color: "#a83229" },
    { name: "Yellow pear", shape: "pear", color: "#d4ab36" },
    { name: "Blue plum", shape: "ball", color: "#423483" },
  ],
} as const;

type Point = { x: number; y: number };
type Grab = { id: number; start: Point; offset: Point; last: Point; speed: number; moved: boolean };

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function ToyPiece({ name, shape, color, slot }: { name: string; shape: string; color: string; slot: number }) {
  const piece = useRef<HTMLButtonElement>(null);
  const grab = useRef<Grab>(null);
  const skipClick = useRef(false);
  const flight = useRef<Animation>(null);
  const position = useRef<Point>({ x: 0, y: 0 });

  function setPosition(point: Point) {
    position.current = point;
    if (piece.current) piece.current.style.transform = `translate(${point.x}px, ${point.y}px)`;
  }

  function settle(button: HTMLButtonElement, point: Point, speed: number) {
    const tray = button.parentElement?.getBoundingClientRect();
    if (!tray) return;
    const baseLeft = button.getBoundingClientRect().left - point.x;
    const x = clamp(point.x + speed, tray.left - baseLeft, tray.right - baseLeft - button.offsetWidth);
    setPosition({ x, y: 0 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lift = Math.max(24, Math.min(74, 34 - point.y / 6));
    flight.current = button.animate([
      { transform: `translate(${point.x}px,${point.y}px) rotate(0deg)` },
      { transform: `translate(${(point.x + x) / 2}px,${-lift}px) rotate(${speed / 4 + 8}deg)`, offset: .28 },
      { transform: `translate(${x}px,0) rotate(-6deg)`, offset: .67 },
      { transform: `translate(${x}px,-9px) rotate(3deg)`, offset: .83 },
      { transform: `translate(${x}px,0) rotate(0deg)` },
    ], { duration: 640, easing: "cubic-bezier(.24,.49,.38,1)" });
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || grab.current) return;
    const point = { x: event.clientX, y: event.clientY };
    flight.current?.cancel();
    skipClick.current = false;
    grab.current = { id: event.pointerId, start: point, offset: position.current, last: point, speed: 0, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function drag(event: PointerEvent<HTMLButtonElement>) {
    const held = grab.current;
    const tray = event.currentTarget.parentElement;
    if (!held || held.id !== event.pointerId || !tray) return;
    const x = event.clientX - held.start.x;
    const y = event.clientY - held.start.y;
    if (!held.moved && Math.hypot(x, y) <= 5) return;

    const button = event.currentTarget;
    const bounds = tray.getBoundingClientRect();
    const baseLeft = button.getBoundingClientRect().left - position.current.x;
    held.speed = clamp((event.clientX - held.last.x) * 4, -108, 108);
    held.last = { x: event.clientX, y: event.clientY };
    held.moved = true;
    setPosition({
      x: clamp(held.offset.x + x, bounds.left - baseLeft, bounds.right - baseLeft - button.offsetWidth),
      y: clamp(held.offset.y + y, button.offsetHeight - bounds.height, 0),
    });
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const held = grab.current;
    if (!held || held.id !== event.pointerId) return;
    grab.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!held.moved) return;
    skipClick.current = event.type !== "pointercancel";
    settle(event.currentTarget, position.current, event.type === "pointercancel" ? 0 : held.speed);
  }

  return <button
    ref={piece}
    type="button"
    className={styles.piece}
    data-shape={shape}
    aria-label={`Toss the ${name.toLowerCase()}`}
    style={{ "--piece-color": color, "--slot": slot } as CSSProperties}
    onPointerDown={begin}
    onPointerMove={drag}
    onPointerUp={release}
    onPointerCancel={release}
    onClick={(event) => {
      if (skipClick.current && event.detail) {
        skipClick.current = false;
        return;
      }
      flight.current?.cancel();
      settle(event.currentTarget, position.current, slot % 2 === 0 ? 31 : -31);
    }}
  ><span aria-hidden="true" /></button>;
}

function DancingFloor() {
  const [tops, setTops] = useState<{ id: number; x: number; y: number }[]>([]);
  const sequence = useRef(0);

  function addTop(event: MouseEvent<HTMLButtonElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? (event.clientX - bounds.left) / bounds.width * 100 : 24 + sequence.current * 13 % 50;
    const y = event.detail ? (event.clientY - bounds.top) / bounds.height * 100 : 49;
    const top = { id: sequence.current++, x: clamp(x, 7, 93), y: clamp(y, 44, 89) };
    setTops((current) => [...current.slice(-7), top]);
  }

  return <button type="button" className={styles.floor} aria-label="Drop a dancing top on the floor" onClick={addTop}>
    <span className={styles.floorLabel}>tap for a top</span>
    {tops.map(({ id, x, y }) => <span className={styles.top} aria-hidden="true" key={id} style={{ "--x": `${x}%`, "--y": `${y}%`, "--top-color": ["#e85336", "#5aaceb", "#f6daa0", "#ef9ab5"][id % 4] } as CSSProperties} />)}
  </button>;
}

export function SceneToy({ chapter, active }: { chapter: 5 | 9 | 10; active: boolean }) {
  if (!active) return null;
  if (chapter === 9) return <DancingFloor />;

  return <div className={styles.tray} role="group" aria-label="Draggable studio props">
    <span className={styles.trayLabel} aria-hidden="true">drag a prop</span>
    {props[chapter].map((item, index) => <ToyPiece key={item.name} {...item} slot={index} />)}
  </div>;
}
