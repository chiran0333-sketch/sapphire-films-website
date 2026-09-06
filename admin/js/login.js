/*
    SAPPHIRE FILMS ENTERTAINMENT
    ADMIN LOGIN
*/


/* =========================================
   API
========================================= */

const API_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"

        ? "http://localhost:3000"

        : window.location.origin;



/* =========================================
   INITIALIZE
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeLogin();

    }
);



/* =========================================
   INITIALIZE LOGIN
========================================= */

function initializeLogin() {

    const form =
        document.getElementById(
            "login-form"
        );


    if (
        !form
    ) {

        return;

    }


    form.addEventListener(
        "submit",
        handleLogin
    );

}



/* =========================================
   LOGIN
========================================= */

async function handleLogin(
    event
) {

    event.preventDefault();


    const form =
        event.currentTarget;


    const emailInput =
        document.getElementById(
            "email"
        );


    const passwordInput =
        document.getElementById(
            "password"
        );


    const message =
        document.getElementById(
            "login-message"
        );


    const button =
        form.querySelector(
            ".login-button"
        );


    if (
        !emailInput ||
        !passwordInput
    ) {

        return;

    }


    const email =
        emailInput.value.trim();


    const password =
        passwordInput.value;


    if (
        !email ||
        !password
    ) {

        showLoginMessage(
            message,
            "PLEASE ENTER YOUR EMAIL AND PASSWORD.",
            "error"
        );

        return;

    }


    /*
        Disable the button while
        authentication is processing.
    */

    if (
        button
    ) {

        button.disabled =
            true;

        button.classList.add(
            "loading"
        );

    }


    showLoginMessage(
        message,
        "AUTHENTICATING...",
        "loading"
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/auth/login`,
                {

                    method:
                        "POST",

                    credentials:
                        "include",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            email,

                            password

                        })

                }
            );


        /*
            Try to read JSON even when
            the server returns an error.
        */

        let data = null;


        try {

            data =
                await response.json();

        }

        catch (
            jsonError
        ) {

            data =
                null;

        }


        if (
            !response.ok ||
            !data ||
            !data.success
        ) {

            throw new Error(
                data &&
                data.message

                    ?

                    data.message

                    :

                    "Invalid email or password."
            );

        }


        /*
            Login successful.

            The backend uses express-session,
            so the browser receives the
            sapphire.sid session cookie here.
        */

        showLoginMessage(
            message,
            "LOGIN SUCCESSFUL. REDIRECTING...",
            "success"
        );


        /*
            Small delay so the user can see
            the successful login message.
        */

        setTimeout(
            () => {

                window.location.href =
                    "dashboard.html";

            },
            350
        );

    }

    catch (
        error
    ) {

        console.error(
            "Login error:",
            error
        );


        showLoginMessage(
            message,
            error.message ||
            "LOGIN FAILED. PLEASE TRY AGAIN.",
            "error"
        );


        /*
            Keep the email field populated,
            but clear the password field.
        */

        passwordInput.value =
            "";

    }

    finally {

        /*
            Re-enable the button only if
            we are still on the login page.
        */

        if (
            button
        ) {

            button.disabled =
                false;

            button.classList.remove(
                "loading"
            );

        }

    }

}



/* =========================================
   LOGIN MESSAGE
========================================= */

function showLoginMessage(
    element,
    text,
    type
) {

    if (
        !element
    ) {

        return;

    }


    element.textContent =
        text;


    element.classList.remove(
        "error",
        "success",
        "loading"
    );


    if (
        type
    ) {

        element.classList.add(
            type
        );

    }

}



/* =========================================
   ENTER KEY SUPPORT
========================================= */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key !==
            "Enter"
        ) {

            return;

        }


        const activeElement =
            document.activeElement;


        if (
            activeElement &&
            (
                activeElement.id === "email" ||
                activeElement.id === "password"
            )
        ) {

            const form =
                document.getElementById(
                    "login-form"
                );


            if (
                form
            ) {

                /*
                    The browser normally handles
                    this automatically, but this
                    keeps the behaviour reliable.
                */

                if (
                    typeof form.requestSubmit ===
                    "function"
                ) {

                    form.requestSubmit();

                }

            }

        }

    }
);