/**
 * Slow auto-rotation + pointer parallax. Framework-free; read the fields each frame.
 * Pointer position is normalised to -1..1 over the tracked element (or window).
 */
export interface MotionOptions {
  speed: number; // rad/s
  autoRotate: boolean;
  parallax: boolean;
  tilt: number; // rad, max tilt toward the pointer
  ease: number;
  /** "x": parallax follows horizontal pointer movement only; "xy": both. */
  axes?: "x" | "xy";
  /** Drag left/right to spin around the vertical axis. */
  draggable?: boolean;
  /** ms after a drag before the slow drift resumes. */
  resumeDelay?: number;
}

export class MotionController {
  yaw: number;
  /** Eased pointer, -1..1. */
  px = 0;
  py = 0;
  opts: MotionOptions;
  private tx = 0;
  private ty = 0;
  private spin = 0;
  private paused = false;
  private focus: number | null = null;
  private reduced = false;
  private dragging = false;
  private lastX = 0;
  private lastT = 0;
  private inertia = 0;
  private releasedAt = -Infinity;
  private el: HTMLElement | null = null;

  constructor(yaw: number, opts: MotionOptions) {
    this.yaw = yaw;
    this.opts = opts;
    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.reduced = mq.matches;
      mq.addEventListener?.("change", (e) => (this.reduced = e.matches));
    }
  }

  setOptions(o: Partial<MotionOptions>) {
    this.opts = { ...this.opts, ...o };
    if (this.el) {
      this.el.style.cursor = this.opts.draggable ? "grab" : "";
      this.el.style.touchAction = this.opts.draggable ? "pan-y" : "";
    }
  }
  pause() {
    this.paused = true;
  }
  resume() {
    this.paused = false;
  }

  focusYaw(target: number) {
    const tau = Math.PI * 2;
    let d = (((target - this.yaw) % tau) + tau) % tau;
    if (d > Math.PI) d -= tau;
    this.focus = this.yaw + d;
  }

  /** Globe yaw/pitch offsets from the pointer (radians). */
  get tiltX() {
    return this.opts.axes === "xy" ? -this.py * this.opts.tilt : 0;
  }
  get tiltY() {
    return this.px * this.opts.tilt;
  }

  update(dtIn: number) {
    const dt = Math.min(dtIn, 0.1);
    const k = 1 - Math.exp(-dt * this.opts.ease);
    const on = this.opts.parallax && !this.reduced;
    this.px += ((on ? this.tx : 0) - this.px) * k;
    this.py += ((on && this.opts.axes === "xy" ? this.ty : 0) - this.py) * k;
    if (this.dragging) return; // yaw follows the pointer directly while dragging
    // inertia after a drag
    this.yaw += this.inertia * dt;
    this.inertia *= Math.exp(-dt * 3.5);
    if (this.focus !== null) {
      this.yaw += (this.focus - this.yaw) * (1 - Math.exp(-dt * 3));
      if (Math.abs(this.focus - this.yaw) < 1e-4) this.focus = null;
      return;
    }
    const waiting = performance.now() - this.releasedAt < (this.opts.resumeDelay ?? 1500);
    const target = this.opts.autoRotate && !this.paused && !this.reduced && !waiting ? this.opts.speed : 0;
    this.spin += (target - this.spin) * (1 - Math.exp(-dt * 1.5)); // eased start, no jump on mount
    this.yaw += this.spin * dt;
  }

  /** Track the pointer over `el` (or the whole window). Returns a cleanup function. */
  attach(el: HTMLElement, target: "container" | "window" = "container"): () => void {
    const src: HTMLElement | Window = target === "window" ? window : el;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // no parallax from scrolling fingers
      const r =
        target === "window"
          ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
          : el.getBoundingClientRect();
      this.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1));
      this.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1));
    };
    const leave = () => {
      this.tx = 0;
      this.ty = 0;
    };

    // horizontal drag → spin around the vertical axis only
    const down = (e: PointerEvent) => {
      if (!this.opts.draggable || (e.pointerType === "mouse" && e.button !== 0)) return;
      this.dragging = true;
      this.focus = null;
      this.inertia = 0;
      this.spin = 0;
      this.lastX = e.clientX;
      this.lastT = performance.now();
      el.setPointerCapture?.(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const drag = (e: PointerEvent) => {
      if (!this.dragging) return;
      const k = (Math.PI * 1.1) / Math.max(200, el.clientWidth);
      const dx = (e.clientX - this.lastX) * k;
      const now = performance.now();
      this.yaw += dx;
      this.inertia = this.inertia * 0.6 + (dx / (Math.max(1, now - this.lastT) / 1000)) * 0.4;
      this.lastX = e.clientX;
      this.lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.releasedAt = performance.now();
      if (performance.now() - this.lastT > 80) this.inertia = 0; // held still before letting go
      this.inertia = Math.max(-4, Math.min(4, this.inertia));
      el.releasePointerCapture?.(e.pointerId);
      el.style.cursor = this.opts.draggable ? "grab" : "";
    };

    this.el = el;
    el.style.cursor = this.opts.draggable ? "grab" : "";
    el.style.touchAction = this.opts.draggable ? "pan-y" : ""; // vertical swipes still scroll the page
    src.addEventListener("pointermove", move as EventListener);
    (target === "window" ? document.documentElement : el).addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      src.removeEventListener("pointermove", move as EventListener);
      (target === "window" ? document.documentElement : el).removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.style.cursor = "";
      el.style.touchAction = "";
      this.el = null;
    };
  }
}
