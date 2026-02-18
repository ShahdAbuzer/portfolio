"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

type AnimateOn = "hover" | "view";
type RevealDirection = "start" | "end";

type DecryptedTextProps = {
  text: string;
  speed?: number;
  maxIterations?: number;
  characters?: string;
  className?: string;
  parentClassName?: string;
  encryptedClassName?: string;
  animateOn?: AnimateOn;
  revealDirection?: RevealDirection;
  sequential?: boolean;
  useOriginalCharsOnly?: boolean;
};

const DEFAULT_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>/?";

const DecryptedText = ({
  text,
  speed = 60,
  maxIterations = 16,
  characters = DEFAULT_CHARS,
  className = "",
  parentClassName = "",
  encryptedClassName = "",
  animateOn = "hover",
  revealDirection = "end",
  sequential = false,
  useOriginalCharsOnly = false,
}: DecryptedTextProps) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasAnimatedInViewRef = useRef(false);

  const originalChars = useMemo(() => text.split(""), [text]);
  const revealOrder = useMemo(() => {
    const indices = originalChars
      .map((char, idx) => (char === " " ? -1 : idx))
      .filter((idx) => idx !== -1);
    return revealDirection === "start" ? indices : [...indices].reverse();
  }, [originalChars, revealDirection]);

  const pool = useMemo(() => {
    if (!useOriginalCharsOnly) return characters;
    const unique = Array.from(new Set(originalChars.filter((ch) => ch !== " "))).join("");
    return unique.length > 0 ? unique : characters;
  }, [characters, originalChars, useOriginalCharsOnly]);

  const [displayChars, setDisplayChars] = useState<string[]>(originalChars);
  const [revealed, setRevealed] = useState<boolean[]>(originalChars.map(() => true));
  const [running, setRunning] = useState(false);

  useEffect(() => {
    hasAnimatedInViewRef.current = false;
  }, [text]);

  const stopAnimation = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setDisplayChars(originalChars);
    setRevealed(originalChars.map(() => true));
    setRunning(false);
  }, [originalChars]);

  const getRandomChar = useCallback(() => {
    if (!pool.length) return "";
    return pool[Math.floor(Math.random() * pool.length)];
  }, [pool]);

  const startAnimation = useCallback(() => {
    if (running || revealOrder.length === 0) return;

    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(true);

    const initialRevealed = originalChars.map((ch) => ch === " ");
    setRevealed(initialRevealed);

    let step = 0;
    intervalRef.current = setInterval(() => {
      step += 1;

      const nextRevealed = [...initialRevealed];
      if (sequential) {
        const revealCount = Math.min(step, revealOrder.length);
        for (let i = 0; i < revealCount; i += 1) nextRevealed[revealOrder[i]] = true;
      } else {
        const revealCount = Math.min(
          revealOrder.length,
          Math.floor((step / Math.max(maxIterations, 1)) * revealOrder.length)
        );
        for (let i = 0; i < revealCount; i += 1) nextRevealed[revealOrder[i]] = true;
      }

      const nextChars = originalChars.map((ch, idx) => {
        if (nextRevealed[idx]) return ch;
        if (ch === " ") return " ";
        return getRandomChar();
      });

      setDisplayChars(nextChars);
      setRevealed(nextRevealed);

      if (step >= maxIterations) stopAnimation();
    }, speed);
  }, [
    getRandomChar,
    maxIterations,
    originalChars,
    revealOrder,
    running,
    sequential,
    speed,
    stopAnimation,
  ]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (animateOn !== "view") return;
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedInViewRef.current) {
            hasAnimatedInViewRef.current = true;
            startAnimation();
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [animateOn, startAnimation]);

  return (
    <span
      ref={containerRef}
      className={parentClassName}
      onMouseEnter={animateOn === "hover" ? startAnimation : undefined}
    >
      {displayChars.map((char, idx) => {
        const revealedClass = revealed[idx] ? className : encryptedClassName;
        return (
          <span key={idx} className={revealedClass}>
            {char}
          </span>
        );
      })}
    </span>
  );
};

export default DecryptedText;
