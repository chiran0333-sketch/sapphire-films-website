/*
    SAPPHIRE FILMS ENTERTAINMENT
    FORGOT PASSWORD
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
                "forgot-password-form"
            );


        if (!form) {
            return;
        }


        form.addEventListener(
            "submit",
            handleForgotPassword
        );

    }
);



/* =========================================
   SUBMIT
========================================= */

async function handleForgotPassword(
    event
) {

    event.preventDefault();


    const emailInput =
        document.getElementById(
            "email"
        );

    const message =
        document.getElementById(
            "forgot-password-message"
        );

    const button =
        event.currentTarget.querySelector(
            ".login-button"
        );


    if (!emailInput) {
        return;
    }


    const email =
        emailInput.value.trim();


    if (!email) {

        showMessage(
            message,
            "PLEASE ENTER YOUR EMAIL.",
            "error"
        );

        return;

    }


    if (button) {

        button.disabled = true;

        button.classList.add("loading");

    }


    showMessage(
        message,
        "SENDING...",
        "loading"
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/auth/forgot-password`,
                {

                    method: "POST",

                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email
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
                    : "Could not send the reset link."
            );

        }


        showMessage(
            message,
            data.message ||
                "IF THAT EMAIL IS REGISTERED, A RESET LINK HAS BEEN SENT.",
            "success"
        );


        emailInput.value = "";

    }

    catch (error) {

        console.error(
            "Forgot password error:",
            error
        );


        showMessage(
            message,
            error.message,
            "error"
        );

    }

    finally {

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
