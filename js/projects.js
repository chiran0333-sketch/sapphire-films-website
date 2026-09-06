import Lenis from "lenis";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";


/* =========================
   GSAP
========================= */

gsap.registerPlugin(
    ScrollTrigger
);



/* =========================
   LENIS
========================= */

const lenis = new Lenis({

    smoothWheel: true,

    lerp: 0.08

});


lenis.on(
    "scroll",
    ScrollTrigger.update
);


gsap.ticker.add((time) => {

    lenis.raf(
        time * 1000
    );

});


gsap.ticker.lagSmoothing(0);



/* =========================
   HERO IMAGE
========================= */

const heroImage =
    document.querySelector(
        ".project-hero-image img"
    );


if (heroImage) {

    gsap.to(heroImage, {

        scale: 1,

        duration: 2,

        ease: "power3.out"

    });

}



/* =========================
   HERO TEXT
========================= */

const heroContent =
    document.querySelector(
        ".project-hero-content"
    );


if (heroContent) {

    gsap.from(
        heroContent.children,
        {

            opacity: 0,

            y: 50,

            duration: 1.2,

            stagger: 0.15,

            ease: "power4.out"

        }
    );

}



/* =========================
   IMAGE PARALLAX
========================= */

const images =
    document.querySelectorAll(
        ".project-gallery img, .project-image-section img"
    );


images.forEach((image) => {

    gsap.to(image, {

        yPercent: -8,

        ease: "none",

        scrollTrigger: {

            trigger: image,

            start: "top bottom",

            end: "bottom top",

            scrub: true

        }

    });

});



/* =========================
   SECTION REVEALS
========================= */

const sections =
    document.querySelectorAll(
        ".project-information, .credits-section, .next-project"
    );


sections.forEach((section) => {

    gsap.from(
        section.children,
        {

            opacity: 0,

            y: 60,

            duration: 1,

            stagger: 0.15,

            ease: "power3.out",

            scrollTrigger: {

                trigger: section,

                start: "top 80%",

                toggleActions:
                    "play none none reverse"

            }

        }
    );

});



/* =========================
   REFRESH
========================= */

window.addEventListener(
    "load",
    () => {

        ScrollTrigger.refresh();

    }
);