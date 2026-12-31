// Reference-counted scroll lock. Preloader and Hero each want to lock
// scroll independently and on their own schedule (Preloader for a fixed
// ~6s, Hero until its intro is watched or skipped), and they can mount at
// nearly the same moment — a naive "capture the previous value, restore it
// later" per-component approach races: whichever one's effect runs second
// captures the other's "hidden" as its own "original" value, so restoring
// it later re-locks scroll instead of freeing it. Counting lock/unlock
// calls instead means only clearing the real original value once nothing
// is holding the lock anymore, regardless of mount/unmount order.
let lockCount = 0;

export function lockScroll() {
  if (lockCount === 0) {
    document.documentElement.style.overflow = "hidden";
  }
  lockCount += 1;
}

export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.documentElement.style.overflow = "";
  }
}
