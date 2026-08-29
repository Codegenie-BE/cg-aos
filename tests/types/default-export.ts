import cgAOS, { cgAOS as namedCgAOS, type CgInstance } from 'cg-aos';

const defaultInstance: CgInstance = cgAOS.init({ once: false });
const namedInstance: CgInstance = namedCgAOS.init();

defaultInstance.observe(document.createElement('div'));
defaultInstance.unobserve(document.createElement('div'));
defaultInstance.destroy();
namedInstance.destroy();
