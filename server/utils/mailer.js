/*
    SAPPHIRE FILMS ENTERTAINMENT
    EMAIL SENDER (GMAIL SMTP)
*/

const nodemailer =
    require("nodemailer");


/* =========================================================
   TRANSPORTER
========================================================= */

let transporter =
    null;


function getTransporter() {

    if (transporter) {
        return transporter;
    }


    if (
        !process.env.GMAIL_USER ||
        !process.env.GMAIL_APP_PASSWORD
    ) {

        return null;

    }


    transporter =
        nodemailer.createTransport({

            service:
                "gmail",

            /*
                Some hosting environments (e.g. Render)
                can resolve Gmail's SMTP server to an
                IPv6 address that isn't actually routable
                from the container, causing ENETUNREACH.
                Forcing IPv4 avoids that entirely.
            */
            family:
                4,

            auth: {

                user:
                    process.env.GMAIL_USER,

                pass:
                    process.env.GMAIL_APP_PASSWORD

            }

        });


    return transporter;

}



/* =========================================================
   SEND PASSWORD RESET EMAIL
========================================================= */

async function sendPasswordResetEmail(
    to,
    resetURL
) {

    const activeTransporter =
        getTransporter();


    if (!activeTransporter) {

        throw new Error(
            "Email is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in .env."
        );

    }


    await activeTransporter.sendMail({

        from:
            `"Sapphire Films Entertainment" <${process.env.GMAIL_USER}>`,

        to,

        subject:
            "Reset your Sapphire admin password",

        text:
            `A password reset was requested for your Sapphire Films Entertainment admin account.\n\n` +
            `Reset your password here (valid for 30 minutes):\n${resetURL}\n\n` +
            `If you did not request this, you can safely ignore this email.`,

        html:
            `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="color-scheme" content="dark">
                    <meta name="supported-color-schemes" content="dark">
                </head>
                <body style="margin:0; padding:0; background:#0a0a0a;">
                    <div style="font-family: Arial, Helvetica, sans-serif; background:#0a0a0a; color:#ffffff; padding: 40px;">

                        <p style="font-size:11px; letter-spacing:3px; opacity:.5; margin: 0 0 20px;">
                            SAPPHIRE FILMS ENTERTAINMENT
                        </p>

                        <h1 style="font-size:22px; font-weight:400; margin: 0 0 20px; color:#ffffff;">
                            Reset your admin password
                        </h1>

                        <p style="font-size:14px; line-height:1.7; color:rgba(255,255,255,.75); max-width:480px;">
                            A password reset was requested for your Sapphire Films Entertainment
                            admin account. This link is valid for 30 minutes.
                        </p>

                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 30px 0;">
                            <tr>
                                <td
                                    bgcolor="#ffffff"
                                    style="background-color:#ffffff; border-radius:2px;"
                                >
                                    <a
                                        href="${resetURL}"
                                        style="display:inline-block; padding:14px 24px; color:#000000 !important; text-decoration:none; font-size:12px; letter-spacing:2px; font-family: Arial, Helvetica, sans-serif;"
                                    >
                                        RESET PASSWORD
                                    </a>
                                </td>
                            </tr>
                        </table>

                        <p style="font-size:11px; line-height:1.6; color:rgba(255,255,255,.4);">
                            If you did not request this, you can safely ignore this email.
                        </p>

                    </div>
                </body>
                </html>
            `

    });

}



module.exports = {

    sendPasswordResetEmail

};
