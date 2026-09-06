/*
    SAPPHIRE FILMS ENTERTAINMENT
    RESET PASSWORD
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

        const form =
            document.getElementById(
                "reset-password-form"
            );


        if (!form) {
            return;
        }


        const token =
            getTokenFromURL();


        if (!token) {

            const message =
                document.getElementById(
                    "reset-password-message"
                );


            showMessage(
                message,
                "THIS RESET LINK IS MISSING OR INVALID.",
                "error"
            );


            const button =
                form.querySelector(
                    ".login-button"
                );


            if (button) {

                button.disabled = true;

            }


            return;

        }


        form.addEventListener(
            "submit",
            handleResetPassword
        );

    }
);



/* =========================================
   GET TOKEN FROM URL
========================================= */

function getTokenFromURL() {

    const params =
        new URLSearchParams(
            window.location.search
        );


    return params.get(
        "token"
    );

}



/* =========================================
   SUBMIT
========================================= */

async function handleResetPassword(
    event
) {

    event.preventDefault();


    const passwordInput =
        document.getElementById(
            "password"
        );

    const confirmInput =
        document.getElementById(
            "confirm-password"
        );

    const message =
        document.getElementById(
            "reset-password-message"
        );

    const button =
        event.currentTarget.querySelector(
            ".login-button"
        );


    if (
        !passwordInput ||
        !confirmInput
    ) {

        return;

    }


    const password =
        passwordInput.value;

    const confirmPassword =
        confirmInput.value;


    if (
        password.length < 8
    ) {

        showMessage(
            message,
            "PASSWORD MUST BE AT LEAST 8 CHARACTERS.",
            "error"
        );

        return;

    }


    if (
        password !==
        confirmPassword
    ) {

        showMessage(
            message,
            "PASSWORDS DO NOT MATCH.",
            "error"
        );

        return;

    }


    const token =
        getTokenFromURL();


    if (button) {

        button.disabled = true;

        button.classList.add("loading");

    }


    showMessage(
        message,
        "SAVING...",
        "loading"
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/auth/reset-password`,
                {

                    method: "POST",

                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        token,
                        password
                    })

                }
            );


        let data = null;


        try {

            data =
                await response.json();

        }

        catch (jsonError) {

            data = null;

        }


        if (
            !response.ok ||
            !data ||
            !data.success
        ) {

            throw new Error(
                data && data.message
                    ? data.message
                    : "Could not reset the password."
            );

        }


        showMessage(
            message,
            "PASSWORD UPDATED. REDIRECTING TO LOGIN...",
            "success"
        );


        setTimeout(
            () => {

                window.location.href =
                    "index.html";

            },
            1500
        );

    }

    catch (error) {

        console.error(
            "Reset password error:",
            error
        );


        showMessage(
            message,
            error.message,
            "error"
        );


        if (button) {

            button.disabled = false;

            button.classList.remove("loading");

        }

    }

}



/* =========================================
   MESSAGE
========================================= */

function showMessage(
    element,
    text,
    type
) {

    if (!element) {
        return;
    }


    element.textContent = text;


    element.classList.remove(
        "error",
        "success",
        "loading"
    );


    if (type) {

        element.classList.add(type);

    }

}
