'use client';

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactElement } from 'react';
import { createPortal } from 'react-dom';
import styles from './Tooltip.module.css';

type TriggerProps = Pick<
  HTMLAttributes<HTMLElement>,
  | 'aria-describedby'
  | 'className'
  | 'onClickCapture'
  | 'onContextMenu'
  | 'onPointerCancel'
  | 'onPointerDown'
  | 'onPointerEnter'
  | 'onPointerLeave'
  | 'onPointerMove'
  | 'onPointerUp'
  | 'onFocus'
  | 'onBlur'
  | 'onClick'
>;

type Position = {
  left: number;
  top: number;
  arrow: number;
  side: 'above' | 'below';
};

type TouchPress = {
  id: number;
  x: number;
  y: number;
  held: boolean;
};

export default function Tooltip({
  text,
  children,
  touchTrigger,
}: {
  text: string;
  children: ReactElement<TriggerProps>;
  touchTrigger?: 'tap' | 'hold';
}) {
  const id = useId();
  const bubble = useRef<HTMLSpanElement>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const touchPress = useRef<TouchPress | null>(null);
  const pinnedByTouch = useRef(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<Position | null>(null);

  function dismiss() {
    clearTimeout(leaveTimer.current);
    clearTimeout(holdTimer.current);
    hovered.current = false;
    focused.current = false;
    pinnedByTouch.current = false;
    setAnchor(null);
    setPosition(null);
  }

  function pinTo(element: HTMLElement) {
    clearTimeout(leaveTimer.current);
    pinnedByTouch.current = true;
    setAnchor(element);
  }

  function hideAfterLeaving() {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      if (!hovered.current && !focused.current && !pinnedByTouch.current) dismiss();
    }, 140);
  }

  useEffect(
    () => () => {
      clearTimeout(leaveTimer.current);
      clearTimeout(holdTimer.current);
    },
    [],
  );

  useLayoutEffect(() => {
    if (!anchor) return;

    const margin = 12;
    const gap = 8;

    function reposition() {
      if (!anchor || !bubble.current) return;

      const rect = anchor.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;

      if (rect.bottom <= 0 || rect.top >= viewportHeight) {
        setPosition(null);
        return;
      }

      const { width, height } = bubble.current.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const left = Math.max(margin, Math.min(center - width / 2, viewportWidth - width - margin));
      const spaceAbove = rect.top;
      const spaceBelow = viewportHeight - rect.bottom;
      const side =
        spaceAbove >= height + gap + margin || spaceAbove > spaceBelow ? 'above' : 'below';
      const preferredTop = side === 'above' ? rect.top - height - gap : rect.bottom + gap;

      setPosition({
        left,
        top: Math.max(margin, Math.min(preferredTop, viewportHeight - height - margin)),
        arrow: Math.max(margin, Math.min(center - left, width - margin)),
        side,
      });
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') dismiss();
    }

    function handleOutsideClick(event: MouseEvent) {
      const target = event.target;
      if (
        pinnedByTouch.current &&
        target instanceof Node &&
        !anchor?.contains(target) &&
        !bubble.current?.contains(target)
      ) {
        dismiss();
      }
    }

    reposition();
    anchor.addEventListener('transitionend', reposition);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('keydown', handleEscape);
    if (touchTrigger) document.addEventListener('click', handleOutsideClick, true);

    return () => {
      anchor.removeEventListener('transitionend', reposition);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('keydown', handleEscape);
      if (touchTrigger) document.removeEventListener('click', handleOutsideClick, true);
    };
  }, [anchor, touchTrigger, text]);

  const trigger = cloneElement(children, {
    'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
    className:
      touchTrigger === 'hold'
        ? [children.props.className, styles.holdTrigger].filter(Boolean).join(' ')
        : children.props.className,
    onPointerDown(event) {
      children.props.onPointerDown?.(event);
      clearTimeout(holdTimer.current);
      touchPress.current = null;
      if (!touchTrigger || event.pointerType !== 'touch' || !event.isPrimary) return;

      const element = event.currentTarget;
      const press = { id: event.pointerId, x: event.clientX, y: event.clientY, held: false };
      touchPress.current = press;
      if (touchTrigger !== 'hold') return;

      clearTimeout(leaveTimer.current);
      holdTimer.current = setTimeout(() => {
        press.held = true;
        pinTo(element);
      }, 360);
    },
    onPointerMove(event) {
      children.props.onPointerMove?.(event);
      const press = touchPress.current;
      if (touchTrigger !== 'hold' || press?.id !== event.pointerId || press.held) return;

      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) {
        clearTimeout(holdTimer.current);
      }
    },
    onPointerUp(event) {
      children.props.onPointerUp?.(event);
      if (touchPress.current?.id === event.pointerId) clearTimeout(holdTimer.current);
    },
    onPointerCancel(event) {
      children.props.onPointerCancel?.(event);
      if (touchPress.current?.id !== event.pointerId) return;
      clearTimeout(holdTimer.current);
      touchPress.current = null;
    },
    onPointerEnter(event) {
      children.props.onPointerEnter?.(event);
      if (event.pointerType === 'touch') return;
      clearTimeout(leaveTimer.current);
      hovered.current = true;
      setAnchor(event.currentTarget);
    },
    onPointerLeave(event) {
      children.props.onPointerLeave?.(event);
      if (event.pointerType === 'touch') return;
      hovered.current = false;
      hideAfterLeaving();
    },
    onFocus(event) {
      children.props.onFocus?.(event);
      if (!event.target.matches(':focus-visible')) return;
      clearTimeout(leaveTimer.current);
      focused.current = true;
      setAnchor(event.currentTarget);
    },
    onBlur(event) {
      children.props.onBlur?.(event);
      if (event.currentTarget.contains(event.relatedTarget)) return;
      focused.current = false;
      hideAfterLeaving();
    },
    onContextMenu(event) {
      children.props.onContextMenu?.(event);
      if (touchTrigger === 'hold' && touchPress.current) event.preventDefault();
    },
    onClickCapture(event) {
      if (touchPress.current?.held && event.detail > 0) {
        touchPress.current = null;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      children.props.onClickCapture?.(event);
    },
    onClick(event) {
      children.props.onClick?.(event);
      const tapped = touchTrigger === 'tap' && touchPress.current && event.detail > 0;
      touchPress.current = null;

      if (tapped && !pinnedByTouch.current) {
        pinTo(event.currentTarget);
      } else {
        dismiss();
      }
    },
  });

  return (
    <>
      {trigger}
      {anchor ? (
        createPortal(
          <span
            ref={bubble}
            id={id}
            role="tooltip"
            className={styles.bubble}
            data-side={position?.side}
            style={{ top: position?.top, left: position?.left }}
            onPointerEnter={() => {
              clearTimeout(leaveTimer.current);
              hovered.current = true;
            }}
            onPointerLeave={() => {
              hovered.current = false;
              hideAfterLeaving();
            }}
          >
            <span>{text}</span>
            <span aria-hidden="true" className={styles.arrow} style={{ left: position?.arrow }} />
          </span>,
          document.body,
        )
      ) : (
        <span id={id} role="tooltip" hidden>
          {text}
        </span>
      )}
    </>
  );
}
