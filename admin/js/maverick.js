/*
    SAPPHIRE FILMS ENTERTAINMENT
    MAVERICK UNIT ADMIN
*/


/* =========================================================
   API
========================================================= */

const API_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"

        ? "http://localhost:3000"

        : window.location.origin;



/* =========================================================
   ELEMENTS
========================================================= */

const logoutButton =
    document.getElementById(
        "logout-button"
    );


const sidebarAdminName =
    document.getElementById(
        "sidebar-admin-name"
    );


const membersGrid =
    document.getElementById(
        "members-grid"
    );


const memberCount =
    document.getElementById(
        "member-count"
    );


const modal =
    document.getElementById(
        "member-modal"
    );


const modalTitle =
    document.getElementById(
        "modal-title"
    );


const memberForm =
    document.getElementById(
        "member-form"
    );


const memberId =
    document.getElementById(
        "member-id"
    );


const memberName =
    document.getElementById(
        "member-name"
    );


const memberRole =
    document.getElementById(
        "member-role"
    );


const memberBio =
    document.getElementById(
        "member-bio"
    );


const memberImage =
    document.getElementById(
        "member-image"
    );


const memberImageFile =
    document.getElementById(
        "member-image-file"
    );


const chooseMemberImage =
    document.getElementById(
        "choose-member-image"
    );


const memberImageStatus =
    document.getElementById(
        "member-image-status"
    );


const memberImagePreview =
    document.getElementById(
        "member-image-preview"
    );


const memberImagePreviewImg =
    document.getElementById(
        "member-image-preview-img"
    );


const memberOrder =
    document.getElementById(
        "member-order"
    );


const memberPublished =
    document.getElementById(
        "member-published"
    );


const statusMessage =
    document.getElementById(
        "status-message"
    );


const addMemberButton =
    document.getElementById(
        "add-member-button"
    );


const closeModalButton =
    document.getElementById(
        "close-modal"
    );


const cancelButton =
    document.getElementById(
        "cancel-button"
    );


const saveButton =
    document.getElementById(
        "save-button"
    );



/* =========================================================
   MEDIA URL
========================================================= */

function getMediaURL(url) {

    if (
        !url ||
        typeof url !== "string"
    ) {

        return "";

    }


    if (
        url.startsWith("http://") ||
        url.startsWith("https://")
    ) {

        return url;

    }


    if (
        url.startsWith("/")
    ) {

        return `${API_URL}${url}`;

    }


    return url;

}



/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    const div =
        document.createElement("div");


    div.textContent =
        value || "";


    return div.innerHTML;

}



/* =========================================================
   STATUS
========================================================= */

function showStatus(
    message,
    type = ""
) {

    if (!statusMessage) {
        return;
    }


    statusMessage.textContent =
        message;


    statusMessage.className =
        "status-message";


    if (type) {

        statusMessage.classList.add(
            type
        );

    }


    if (message) {

        setTimeout(
            () => {

                statusMessage.textContent =
                    "";

                statusMessage.className =
                    "status-message";

            },
            4000
        );

    }

}



/* =========================================================
   IMAGE STATUS
========================================================= */

function showImageStatus(
    message,
    type = ""
) {

    if (!memberImageStatus) {
        return;
    }


    memberImageStatus.textContent =
        message;


    memberImageStatus.className =
        "member-image-status";


    if (type) {

        memberImageStatus.classList.add(
            type
        );

    }

}



/* =========================================================
   RESET IMAGE UPLOAD
========================================================= */

function resetImageUpload() {

    if (memberImageFile) {

        memberImageFile.value =
            "";

    }


    if (memberImage) {

        memberImage.value =
            "";

    }


    if (memberImagePreview) {

        memberImagePreview.hidden =
            true;

    }


    if (memberImagePreviewImg) {

        memberImagePreviewImg.src =
            "";

    }


    showImageStatus(
        "NO IMAGE SELECTED"
    );

}



/* =========================================================
   SHOW EXISTING IMAGE
========================================================= */

function showExistingImage(url) {

    const mediaURL =
        getMediaURL(url);


    if (!mediaURL) {

        resetImageUpload();

        return;

    }


    if (memberImage) {

        memberImage.value =
            url;

    }


    if (memberImagePreviewImg) {

        memberImagePreviewImg.src =
            mediaURL;

    }


    if (memberImagePreview) {

        memberImagePreview.hidden =
            false;

    }


    showImageStatus(
        "CURRENT IMAGE"
    );

}



/* =========================================================
   OPEN FILE PICKER
========================================================= */

if (chooseMemberImage) {

    chooseMemberImage.addEventListener(
        "click",
        () => {

            if (memberImageFile) {

                memberImageFile.click();

            }

        }
    );

}



/* =========================================================
   UPLOAD MEMBER IMAGE
========================================================= */

async function uploadMemberImage(file) {

    if (!file) {

        return null;

    }


    const allowedTypes = [

        "image/jpeg",

        "image/png",

        "image/webp",

        "image/gif"

    ];


    if (
        !allowedTypes.includes(
            file.type
        )
    ) {

        throw new Error(
            "Please select a JPG, PNG, WEBP or GIF image."
        );

    }


    /*
        20 MB maximum for team portraits.
    */

    if (
        file.size >
        20 * 1024 * 1024
    ) {

        throw new Error(
            "Member image must be smaller than 20 MB."
        );

    }


    showImageStatus(
        "UPLOADING IMAGE..."
    );


    if (chooseMemberImage) {

        chooseMemberImage.disabled =
            true;

        chooseMemberImage.textContent =
            "UPLOADING...";

    }


    const formData =
        new FormData();


    formData.append(
        "media",
        file
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/uploads`,
                {

                    method:
                        "POST",

                    credentials:
                        "include",

                    body:
                        formData

                }
            );


        let data = null;


        try {

            data =
                await response.json();

        }

        catch (jsonError) {

            throw new Error(
                `Upload server returned HTTP ${response.status}.`
            );

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                `Could not upload member image. HTTP ${response.status}.`
            );

        }


        if (!data.url) {

            throw new Error(
                "Upload completed but no image URL was returned."
            );

        }


        if (memberImage) {

            memberImage.value =
                data.url;

        }


        if (memberImagePreviewImg) {

            memberImagePreviewImg.src =
                getMediaURL(
                    data.url
                );

        }


        if (memberImagePreview) {

            memberImagePreview.hidden =
                false;

        }


        showImageStatus(
            "IMAGE UPLOADED",
            "success"
        );


        showStatus(
            "IMAGE UPLOADED SUCCESSFULLY.",
            "success"
        );


        return data.url;

    }

    finally {

        if (chooseMemberImage) {

            chooseMemberImage.disabled =
                false;

            chooseMemberImage.textContent =
                "CHOOSE IMAGE +";

        }

    }

}



/* =========================================================
   IMAGE FILE CHANGE
========================================================= */

if (memberImageFile) {

    memberImageFile.addEventListener(
        "change",
        async () => {

            const file =
                memberImageFile.files &&
                memberImageFile.files[0];


            if (!file) {

                return;

            }


            try {

                await uploadMemberImage(
                    file
                );

            }

            catch (error) {

                console.error(
                    "Member image upload error:",
                    error
                );


                memberImageFile.value =
                    "";


                if (memberImage) {

                    memberImage.value =
                        "";

                }


                if (memberImagePreview) {

                    memberImagePreview.hidden =
                        true;

                }


                showImageStatus(
                    error.message,
                    "error"
                );


                showStatus(
                    error.message,
                    "error"
                );

            }

        }
    );

}



/* =========================================================
   LOAD MEMBERS
========================================================= */

async function loadMembers() {

    try {

        membersGrid.innerHTML = `

            <div class="loading-state">
                LOADING MAVERICK UNIT
            </div>

        `;


        const response =
            await fetch(
                `${API_URL}/api/team/admin`,
                {

                    credentials:
                        "include"

                }
            );


        if (
            response.status === 401 ||
            response.status === 403
        ) {

            membersGrid.innerHTML = `

                <div class="empty-state">

                    <strong>
                        ADMIN LOGIN REQUIRED
                    </strong>

                    <span>
                        Please log in to manage the Maverick Unit.
                    </span>

                </div>

            `;

            return;

        }


        if (!response.ok) {

            throw new Error(
                "Could not load team members."
            );

        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Could not load team members."
            );

        }


        renderMembers(
            data.members || []
        );

    }

    catch (error) {

        console.error(
            "Maverick Unit loading error:",
            error
        );


        membersGrid.innerHTML = `

            <div class="empty-state">

                <strong>
                    UNABLE TO LOAD MAVERICK UNIT
                </strong>

                <span>
                    ${escapeHTML(
                        error.message
                    )}
                </span>

            </div>

        `;

    }

}



/* =========================================================
   RENDER MEMBERS
========================================================= */

function renderMembers(members) {

    memberCount.textContent =
        members.length
            .toString()
            .padStart(
                2,
                "0"
            );


    if (members.length === 0) {

        membersGrid.innerHTML = `

            <div class="empty-state">

                <strong>
                    NO TEAM MEMBERS YET
                </strong>

                <span>
                    Add your first Maverick Unit member.
                </span>

            </div>

        `;

        return;

    }


    membersGrid.innerHTML =
        members
            .map(
                member =>
                    createMemberCard(
                        member
                    )
            )
            .join("");

}



/* =========================================================
   CREATE MEMBER CARD
========================================================= */

function createMemberCard(member) {

    const name =
        escapeHTML(
            member.name
        );


    const role =
        escapeHTML(
            member.role ||
            "Maverick Unit"
        );


    const bio =
        escapeHTML(
            member.bio ||
            ""
        );


    const imageURL =
        getMediaURL(
            member.image_url
        );


    const image =
        imageURL

            ? `

                <img
                    src="${escapeHTML(
                        imageURL
                    )}"
                    alt="${name}"
                    loading="lazy"
                >

            `

            : `

                <div class="member-placeholder">
                    SAPPHIRE
                </div>

            `;


    const status =
        Number(
            member.published
        ) === 1

            ? "PUBLISHED"

            : "HIDDEN";


    const statusClass =
        Number(
            member.published
        ) === 1

            ? "published"

            : "hidden";


    return `

        <article
            class="member-card"
        >

            <div class="member-image">

                ${image}

            </div>


            <div class="member-content">

                <div class="member-name">
                    ${name}
                </div>


                <div class="member-role">
                    ${role}
                </div>


                ${
                    bio

                        ? `

                            <div class="member-bio">
                                ${bio}
                            </div>

                        `

                        : ""

                }


                <div class="member-footer">

                    <div
                        class="
                            member-status
                            ${statusClass}
                        "
                    >
                        ${status}
                    </div>


                    <div class="member-actions">

                        <button
                            type="button"
                            class="member-action"
                            data-action="edit"
                            data-id="${member.id}"
                        >
                            EDIT
                        </button>


                        <button
                            type="button"
                            class="member-action"
                            data-action="delete"
                            data-id="${member.id}"
                        >
                            DELETE
                        </button>

                    </div>

                </div>

            </div>

        </article>

    `;

}



/* =========================================================
   OPEN ADD MODAL
========================================================= */

function openAddModal() {

    memberForm.reset();


    memberId.value =
        "";


    memberOrder.value =
        "0";


    memberPublished.value =
        "1";


    resetImageUpload();


    modalTitle.textContent =
        "ADD MEMBER";


    saveButton.textContent =
        "SAVE MEMBER";


    modal.classList.add(
        "open"
    );


    document.body.style.overflow =
        "hidden";


    setTimeout(
        () => {

            memberName.focus();

        },
        100
    );

}



/* =========================================================
   OPEN EDIT MODAL
========================================================= */

async function openEditModal(id) {

    try {

        const response =
            await fetch(
                `${API_URL}/api/team/admin`,
                {

                    credentials:
                        "include"

                }
            );


        if (!response.ok) {

            throw new Error(
                "Could not load member."
            );

        }


        const data =
            await response.json();


        const member =
            (data.members || [])
                .find(
                    item =>
                        Number(
                            item.id
                        ) === Number(
                            id
                        )
                );


        if (!member) {

            throw new Error(
                "Team member not found."
            );

        }


        memberId.value =
            member.id;


        memberName.value =
            member.name || "";


        memberRole.value =
            member.role || "";


        memberBio.value =
            member.bio || "";


        memberOrder.value =
            member.display_order || 0;


        memberPublished.value =
            Number(
                member.published
            ) === 1

                ? "1"

                : "0";


        showExistingImage(
            member.image_url
        );


        modalTitle.textContent =
            "EDIT MEMBER";


        saveButton.textContent =
            "UPDATE MEMBER";


        modal.classList.add(
            "open"
        );


        document.body.style.overflow =
            "hidden";

    }

    catch (error) {

        console.error(
            "Edit member error:",
            error
        );


        showStatus(
            error.message,
            "error"
        );

    }

}



/* =========================================================
   CLOSE MODAL
========================================================= */

function closeModal() {

    modal.classList.remove(
        "open"
    );


    document.body.style.overflow =
        "";


    memberForm.reset();


    memberId.value =
        "";


    resetImageUpload();

}



/* =========================================================
   SAVE MEMBER
========================================================= */

async function saveMember(event) {

    event.preventDefault();


    const id =
        memberId.value.trim();


    const payload = {

        name:
            memberName.value.trim(),

        role:
            memberRole.value.trim(),

        bio:
            memberBio.value.trim(),

        image_url:
            memberImage.value.trim(),

        display_order:
            Number(
                memberOrder.value
            ) || 0,

        published:
            Number(
                memberPublished.value
            )

    };


    if (!payload.name) {

        showStatus(
            "NAME IS REQUIRED.",
            "error"
        );


        memberName.focus();

        return;

    }


    saveButton.disabled =
        true;


    saveButton.textContent =
        id
            ? "UPDATING..."
            : "SAVING...";


    try {

        const url =
            id

                ? `${API_URL}/api/team/${id}`

                : `${API_URL}/api/team`;


        const method =
            id
                ? "PUT"
                : "POST";


        const response =
            await fetch(
                url,
                {

                    method,

                    credentials:
                        "include",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify(
                            payload
                        )

                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not save team member."
            );

        }


        closeModal();


        showStatus(
            id
                ? "TEAM MEMBER UPDATED."
                : "TEAM MEMBER ADDED.",
            "success"
        );


        await loadMembers();

    }

    catch (error) {

        console.error(
            "Save member error:",
            error
        );


        showStatus(
            error.message,
            "error"
        );

    }

    finally {

        saveButton.disabled =
            false;


        saveButton.textContent =
            id
                ? "UPDATE MEMBER"
                : "SAVE MEMBER";

    }

}



/* =========================================================
   DELETE MEMBER
========================================================= */

async function deleteMember(id) {

    const confirmed =
        window.confirm(
            "Delete this team member permanently?"
        );


    if (!confirmed) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/team/${id}`,
                {

                    method:
                        "DELETE",

                    credentials:
                        "include"

                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Could not delete member."
            );

        }


        showStatus(
            "TEAM MEMBER DELETED.",
            "success"
        );


        await loadMembers();

    }

    catch (error) {

        console.error(
            "Delete member error:",
            error
        );


        showStatus(
            error.message,
            "error"
        );

    }

}



/* =========================================================
   EVENTS
========================================================= */

if (addMemberButton) {

    addMemberButton.addEventListener(
        "click",
        openAddModal
    );

}


if (closeModalButton) {

    closeModalButton.addEventListener(
        "click",
        closeModal
    );

}


if (cancelButton) {

    cancelButton.addEventListener(
        "click",
        closeModal
    );

}


if (memberForm) {

    memberForm.addEventListener(
        "submit",
        saveMember
    );

}


const modalBackdrop =
    document.querySelector(
        ".modal-backdrop"
    );


if (modalBackdrop) {

    modalBackdrop.addEventListener(
        "click",
        closeModal
    );

}


document.addEventListener(
    "click",
    (event) => {

        const button =
            event.target.closest(
                ".member-action"
            );


        if (!button) {

            return;

        }


        const action =
            button.dataset.action;


        const id =
            button.dataset.id;


        if (action === "edit") {

            openEditModal(
                id
            );

        }


        if (action === "delete") {

            deleteMember(
                id
            );

        }

    }
);



/* =========================================================
   ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Escape" &&
            modal.classList.contains(
                "open"
            )
        ) {

            closeModal();

        }

    }
);



/* =========================================================
   LOGOUT
========================================================= */

if (
    logoutButton
) {

    logoutButton.addEventListener(

        "click",

        async () => {

            try {

                await fetch(
                    `${API_URL}/api/auth/logout`,
                    {

                        method:
                            "POST",

                        credentials:
                            "include"

                    }
                );

            }

            catch (error) {

                console.error(
                    "Logout error:",
                    error
                );

            }


            window.location.href =
                "index.html";

        }

    );

}



/* =========================================================
   LOAD ADMIN NAME
========================================================= */

async function loadAdminName() {

    if (!sidebarAdminName) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/auth/me`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        if (!response.ok) {
            return;
        }


        const data =
            await response.json();


        const user =
            data?.user ||
            data?.admin ||
            data?.data;


        if (user) {

            sidebarAdminName.textContent =
                user.name ||
                user.email ||
                "ADMIN";
        }

    }

    catch (error) {

        console.log(
            "Could not load admin name."
        );
    }
}



/* =========================================================
   START
========================================================= */

loadMembers();

loadAdminName();