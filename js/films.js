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

const lenis =
    new Lenis({

        smoothWheel: true,

        lerp: 0.08

    });


lenis.on(
    "scroll",
    ScrollTrigger.update
);


gsap.ticker.add(
    (time) => {

        lenis.raf(
            time * 1000
        );

    }
);


gsap.ticker.lagSmoothing(0);


/* =========================
   HERO
========================= */

const hero =
    document.querySelector(
        ".films-hero-content"
    );


if (hero) {

    gsap.from(
        hero.children,
        {

            opacity: 0,

            y: 60,

            duration: 1.2,

            stagger: 0.15,

            ease: "power4.out"

        }
    );

}


const heroImage =
    document.querySelector(
        ".films-hero-background img"
    );


if (heroImage) {

    gsap.to(
        heroImage,
        {

            scale: 1,

            duration: 2,

            ease: "power3.out"

        }
    );

}


/* =========================
   INTRO
========================= */

const intro =
    document.querySelector(
        ".films-intro"
    );


if (intro) {

    gsap.from(
        intro.children,
        {

            opacity: 0,

            y: 60,

            duration: 1,

            stagger: 0.2,

            ease: "power3.out",

            scrollTrigger: {

                trigger: intro,

                start: "top 80%",

                toggleActions:
                    "play none none reverse"

            }

        }
    );

}


/* =========================
   FEATURED FILM
========================= */

const featured =
    document.querySelector(
        ".featured-film-card"
    );


if (featured) {

    const image =
        featured.querySelector(
            ".featured-film-image img"
        );


    gsap.from(
        featured,
        {

            opacity: 0,

            y: 80,

            duration: 1.2,

            ease: "power3.out",

            scrollTrigger: {

                trigger: featured,

                start: "top 80%",

                toggleActions:
                    "play none none reverse"

            }

        }
    );


    if (image) {

        gsap.to(
            image,
            {

                yPercent: -5,

                ease: "none",

                scrollTrigger: {

                    trigger: featured,

                    start: "top bottom",

                    end: "bottom top",

                    scrub: true

                }

            }
        );

    }

}


/* =========================
   FILM DETAILS
========================= */

const details =
    document.querySelector(
        ".film-details"
    );


if (details) {

    gsap.from(
        details.children,
        {

            opacity: 0,

            y: 60,

            duration: 1,

            stagger: 0.2,

            ease: "power3.out",

            scrollTrigger: {

                trigger: details,

                start: "top 80%",

                toggleActions:
                    "play none none reverse"

            }

        }
    );

}


/* =========================
   GALLERY PARALLAX
========================= */

const galleryImages =
    document.querySelectorAll(
        ".film-gallery-item img"
    );


galleryImages.forEach(
    (image) => {

        gsap.to(
            image,
            {

                yPercent: -7,

                ease: "none",

                scrollTrigger: {

                    trigger: image,

                    start: "top bottom",

                    end: "bottom top",

                    scrub: true

                }

            }
        );

    }
);


/* =========================
   UPCOMING FILMS
========================= */

const upcoming =
    document.querySelectorAll(
        ".upcoming-film"
    );


upcoming.forEach(
    (film) => {

        gsap.from(
            film,
            {

                opacity: 0,

                x: -50,

                duration: 0.8,

                ease: "power3.out",

                scrollTrigger: {

                    trigger: film,

                    start: "top 90%",

                    toggleActions:
                        "play none none reverse"

                }

            }
        );

    }
);


/* =========================
   CONTACT
========================= */

const contact =
    document.querySelector(
        ".films-contact"
    );


if (contact) {

    gsap.from(
        contact.children,
        {

            opacity: 0,

            y: 60,

            duration: 1,

            stagger: 0.15,

            ease: "power3.out",

            scrollTrigger: {

                trigger: contact,

                start: "top 80%",

                toggleActions:
                    "play none none reverse"

            }

        }
    );

}


/* =========================
   PROJECT LINKS
========================= */

/*
    Any element carrying:

        data-project-slug="promise"

    will open:

        project.html?slug=promise
*/

const projectLinks =
    document.querySelectorAll(
        "[data-project-slug]"
    );


projectLinks.forEach(
    (element) => {

        element.style.cursor =
            "pointer";


        element.addEventListener(
            "click",
            () => {

                const slug =
                    element.dataset.projectSlug;


                if (!slug) {

                    return;

                }


                window.location.href =
                    `project.html?slug=${encodeURIComponent(
                        slug
                    )}`;

            }
        );

    }
);


/* =========================
   REFRESH
========================= */

window.addEventListener(
    "load",
    () => {

        ScrollTrigger.refresh();

    }
);
