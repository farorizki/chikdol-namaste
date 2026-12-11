/* =====================================================
   FEEDBACK — Fan Feedback Form Submission
   ===================================================== */

function renderFeedback() {
    // Static form; placeholders and labels are handled by applyI18n().
}

function submitFeedback(event) {
    event.preventDefault();

    const nameInput = $('#fb-name');
    const oshiInput = $('#fb-oshi');
    const messageInput = $('#fb-message');
    const name = nameInput ? nameInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !message) {
        toast(t('feedback.required'), 'error');
        if (!name && nameInput) nameInput.focus();
        else if (messageInput) messageInput.focus();
        return;
    }

    const item = {
        id: 'fb_' + Date.now(),
        name: name,
        oshi: oshiInput ? oshiInput.value.trim() : '',
        message: message,
        at: new Date().toISOString(),
        role: state.role
    };

    state.feedback.unshift(item);
    if (!store.set(STORAGE.feedback, state.feedback)) {
        state.feedback.shift();
        toast(t('toast.storageFull'), 'error', 5000);
        return;
    }

    if (nameInput) nameInput.value = '';
    if (oshiInput) oshiInput.value = '';
    if (messageInput) messageInput.value = '';

    toast(t('toast.feedbackSent'), 'success');
    syncRoleUI();
}
