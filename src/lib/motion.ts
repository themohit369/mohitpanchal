import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'expo.out' });

/** Shared smooth easing feel: fast start, long soft settle. */
export const SMOOTH_EASE = 'expo.out';

export { gsap, ScrollTrigger };
