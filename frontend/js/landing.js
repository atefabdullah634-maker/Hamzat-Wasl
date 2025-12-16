// Landing Page JavaScript
document.addEventListener('DOMContentLoaded', function () {
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const closeModal = document.getElementById('closeModal');
    const speedControl = document.getElementById('speedControl');
    const speedValue = document.getElementById('speedValue');
    const saveSettings = document.getElementById('saveSettings');

    // Open settings modal
    if (settingsBtn) {
        settingsBtn.addEventListener('click', function () {
            settingsModal.classList.add('active');
        });
    }

    // Close modal
    if (closeModal) {
        closeModal.addEventListener('click', function () {
            settingsModal.classList.remove('active');
        });
    }

    // Close modal when clicking outside
    settingsModal.addEventListener('click', function (e) {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('active');
        }
    });

    // Speed control
    if (speedControl) {
        speedControl.addEventListener('input', function () {
            speedValue.textContent = this.value + 'x';
        });

        // Load saved speed
        const savedSpeed = localStorage.getItem('animation_speed') || 1.0;
        speedControl.value = savedSpeed;
        speedValue.textContent = savedSpeed + 'x';
    }

    // Save settings
    if (saveSettings) {
        saveSettings.addEventListener('click', function () {
            const speed = speedControl.value;
            const language = document.getElementById('languageSelect').value;
            const subtitles = document.getElementById('subtitlesToggle').checked;

            // Save to localStorage
            localStorage.setItem('animation_speed', speed);
            localStorage.setItem('language', language);
            localStorage.setItem('show_subtitles', subtitles);

            // Show success feedback
            saveSettings.textContent = 'تم الحفظ ✓';
            setTimeout(() => {
                saveSettings.textContent = 'حفظ الإعدادات';
                settingsModal.classList.remove('active');
            }, 1000);
        });
    }
});
