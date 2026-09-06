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
        ".commercial-hero-content"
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


/* =========================
   INTRO
========================= */

const intro =
    document.querySelector(
        ".commercial-intro"
    );


if (intro) {

    gsap.from(
        intro.children,
        {

            opacity: 0,

            y: 70,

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
   SERVICES
========================= */

const services =
    document.querySelectorAll(
        ".service-item"
    );


services.forEach(
    (service) => {

        gsap.from(
            service,
            {

                opacity: 0,

                y: 50,

                duration: 0.8,

                ease: "power3.out",

                scrollTrigger: {

                    trigger: service,

                    start: "top 90%",

                    toggleActions:
                        "play none none reverse"

                }

            }
        );

    }
);


/* =========================
   COMMERCIAL PROJECTS
========================= */

const projects =
    document.querySelectorAll(
        ".commercial-project"
    );


projects.forEach(
    (project) => {


        const image =
            project.querySelector(
                ".commercial-project-image"
            );


        const info =
            project.querySelector(
                ".commercial-project-info"
            );


        if (image) {

            gsap.from(
                image,
                {

                    opacity: 0,

                    y: 100,

                    duration: 1.2,

                    ease: "power3.out",

                    scrollTrigger: {

                        trigger: project,

                        start: "top 85%",

                        toggleActions:
                            "play none none reverse"

                    }

                }
            );

        }


        if (info) {

            gsap.from(
                info,
                {

                    opacity: 0,

                    y: 30,

                    duration: 0.8,

                    delay: 0.2,

                    ease: "power3.out",

                    scrollTrigger: {

                        trigger: project,

                        start: "top 75%",

                        toggleActions:
                            "play none none reverse"

                    }

                }
            );

        }

    }
);


/* =========================
   PROJECT LINKS
========================= */

/*
    Any element carrying:

        data-project-slug="project-slug"

    will open:

        project.html?slug=project-slug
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
   CONTACT
========================= */

const contact =
    document.querySelector(
        ".commercial-contact"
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
   REFRESH
========================= */

window.addEventListener(
    "load",
    () => {

        ScrollTrigger.refresh();

    }
);
